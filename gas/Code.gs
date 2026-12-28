/**
 * =========================================================================
 * 柳井市まちなか夢プラン 共創プラットフォーム
 * Google Apps Script (GAS) 独立運用バックエンド・スクリプト (Code.gs)
 * =========================================================================
 *
 * 【概要】
 * ・外部サーバーや有償AI APIを一切使わず、Googleスプレッドシートのみで完結する完全無料のバックエンドです。
 * ・市民フロントエンド（Vercel/Netlify等）からのアイデア投稿・投票受付、
 *   および毎晩の2軸マトリックス自動集計・キーワード分析・公開データ配信を担います。
 *
 * 【導入手順】
 * 1. Googleドライブで新規スプレッドシートを作成し、名前を「柳井市まちなか夢プラン_管理台帳」にします。
 * 2. シートは必要になったときに自動で作られます（手動で用意する必要はありません）：
 *    - 「ideas」（市民投稿データ）
 *    - 「summary」（毎晩3時自動集計結果）
 *    - 「ビジョン投票」（1票1行）
 *    - 「サポーター応募」（応募者の名簿。氏名と連絡先を含むため、共有相手を運営に限ってください）
 *    - 「募集」（募集担当が作った募集。「状態」を「公開」にするとサイトに出て、「終了」で受付を止めます）
 * 3. 拡張機能 > Apps Script を開き、このコードを貼り付けます。
 * 4. デプロイ > 新しいデプロイ > 種類: ウェブアプリ
 *    - 次のユーザーとして実行: 自分
 *    - アクセスできるユーザー: 全員（匿名ユーザーを含む）
 * 5. 発行された「ウェブアプリURL」をフロントエンドの環境変数または設定に設定します。
 *
 * 【コードを更新したとき】
 * デプロイ > デプロイを管理 > 編集（鉛筆） > バージョン「新バージョン」 > デプロイ
 * 「新しいデプロイ」を選ぶとURLが変わり、サイトとつながらなくなります。
 */

// ==========================================
// 1. GET リクエスト（フロントエンドへのデータ配信）
// ==========================================
function doGet(e) {
  try {
    const action = e.parameter.action || 'get_all_data';
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    
    if (action === 'get_all_data') {
      const ideasSheet = ss.getSheetByName('ideas') || initIdeasSheet(ss);
      const summarySheet = ss.getSheetByName('summary') || initSummarySheet(ss);
      
      const ideas = getSheetDataAsJson(ideasSheet);
      // 承認済（status === 'approved' または 'reflected'）のみフロントに返却
      const publicIdeas = ideas.filter(item => item.status === 'approved' || item.status === 'reflected');
      
      const response = {
        status: 'success',
        timestamp: new Date().toISOString(),
        ideasCount: publicIdeas.length,
        ideas: publicIdeas,
        lastNightlyBatch: summarySheet.getRange('B1').getValue() || '未集計'
      };
      
      return ContentService.createTextOutput(JSON.stringify(response))
        .setMimeType(ContentService.MimeType.JSON);
    }
    
    // 投票数と応募数、公開した募集を返す。応募者の氏名・連絡先は、どのGETでも返さない
    if (action === 'get_counts') {
      return jsonOutput({
        status: 'success',
        visionVotes: countByColumn(ss.getSheetByName(VISION_SHEET), 2),
        applications: countByColumn(ss.getSheetByName(APPLICATION_SHEET), 3, 9, 'キャンセル'),
        recruitments: publicRecruitments(ss.getSheetByName(RECRUITMENT_SHEET))
      });
    }
    
    return ContentService.createTextOutput(JSON.stringify({ status: 'error', message: 'Unknown action' }))
      .setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService.createTextOutput(JSON.stringify({ status: 'error', message: err.toString() }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}

// ==========================================
// 2. POST リクエスト（市民投稿・投票の受付）
// ==========================================
function doPost(e) {
  try {
    const contents = JSON.parse(e.postData.contents);
    const action = contents.action || 'submit_idea';
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    
    if (action === 'submit_idea') {
      const ideasSheet = ss.getSheetByName('ideas') || initIdeasSheet(ss);
      const id = 'sub-' + Utilities.formatDate(new Date(), 'JST', 'yyyyMMddHHmmss');
      
      // ルールベース自動スコアリング（AI不要）
      const calculatedScores = calculateHeuristicScore(contents);
      
      const rowData = [
        id,                                          // ID
        contents.title || '無題',                     // タイトル
        contents.category || 'value_creation',       // カテゴリ
        contents.description || '',                  // 詳細
        contents.authorName || '市民有志',            // 投稿者名
        contents.ageGroup || 'twenties_thirties',    // 年代属性
        contents.residency || 'downtown_station',    // 居住地域
        contents.locationName || '柳井市中心市街地',  // 提案場所
        contents.lat || 33.9678,                     // 緯度
        contents.lng || 132.1075,                    // 経度
        calculatedScores.expectationScore,           // 住民期待度 (0-100)
        calculatedScores.feasibilityScore,           // 実現可能性 (0-100)
        1,                                           // 共感数 (初期値1)
        0,                                           // 要検討数
        'pending',                                   // ステータス（運営が承認するまで公開しない）
        Utilities.formatDate(new Date(), 'JST', 'yyyy/MM/dd HH:mm'),
        (contents.tags || ['まちなか共創']).join(','),
        calculatedScores.priorityZone                // 2軸ゾーン判定
      ];
      
      ideasSheet.appendRow(rowData);
      
      return ContentService.createTextOutput(JSON.stringify({
        status: 'success',
        message: 'アイデアを受け付けました。運営の確認後に公開します',
        id: id,
        scores: calculatedScores
      })).setMimeType(ContentService.MimeType.JSON);
    }
    
    if (action === 'vote_vision') return jsonOutput(saveVisionVote(ss, contents));
    if (action === 'create_recruitment') return jsonOutput(saveRecruitment(ss, contents));
    if (action === 'apply') return jsonOutput(saveApplication(ss, contents));
    
    // 共感（いいね）投票の加算
    if (action === 'upvote') {
      const ideasSheet = ss.getSheetByName('ideas');
      const targetId = contents.id;
      const data = ideasSheet.getDataRange().getValues();
      
      for (let i = 1; i < data.length; i++) {
        if (data[i][0] === targetId) {
          const currentVotes = Number(data[i][12]) || 0;
          ideasSheet.getRange(i + 1, 13).setValue(currentVotes + 1);
          // 期待度スコアも微増
          const currentExp = Number(data[i][10]) || 50;
          ideasSheet.getRange(i + 1, 11).setValue(Math.min(99, currentExp + 1));
          break;
        }
      }
      return ContentService.createTextOutput(JSON.stringify({ status: 'success' }))
        .setMimeType(ContentService.MimeType.JSON);
    }
    
    return ContentService.createTextOutput(JSON.stringify({ status: 'error', message: 'Unknown POST action' }))
      .setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService.createTextOutput(JSON.stringify({ status: 'error', message: err.toString() }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}

// ==========================================
// 2-2. ビジョン投票とサポーター応募の保存
// ==========================================
const VISION_SHEET = 'ビジョン投票';
const APPLICATION_SHEET = 'サポーター応募';

function saveVisionVote(ss, contents) {
  const visionId = cleanText(contents.visionId, 60);
  const voterId = cleanText(contents.voterId, 60);
  if (!visionId || !voterId) return { status: 'error', message: '投票の内容が足りません' };
  
  return withLock(function () {
    const sheet = ensureSheet(ss, VISION_SHEET, ['受付日時', '案ID', '案の名称', '投票者番号（ブラウザごと）']);
    // 同じブラウザからの2票目は数えない（通信のやり直しで重複しないようにする）
    if (!hasRow(sheet, { 4: voterId })) {
      appendTextRow(sheet, [nowText(), visionId, cleanText(contents.visionTitle, 120), voterId]);
    }
    return { status: 'success' };
  });
}

function saveApplication(ss, contents) {
  const postId = cleanText(contents.postId, 60);
  const name = cleanText(contents.name, 60);
  const contact = cleanText(contents.contact, 120);
  if (!postId || !name || !contact) return { status: 'error', message: 'お名前と連絡先を入力してください' };
  
  return withLock(function () {
    const sheet = ensureSheet(ss, APPLICATION_SHEET, [
      '受付日時', '受付番号', '募集ID', '募集名', 'お名前', '連絡先', '希望する役割', 'メモ', '対応状況'
    ]);
    // 同じ受付番号は、通信のやり直しで届いた同じ応募なので2行にしない
    const requestId = cleanText(contents.requestId, 60) || Utilities.getUuid();
    if (!hasRow(sheet, { 2: requestId })) {
      appendTextRow(sheet, [
        nowText(), requestId, postId, cleanText(contents.postTitle, 120), name, contact,
        cleanText(contents.role, 60), cleanText(contents.memo, 500), '未対応'
      ]);
    }
    return { status: 'success' };
  });
}

// ==========================================
// 2-3. 募集の保存と公開
// ==========================================
const RECRUITMENT_SHEET = '募集';
const RECRUITMENT_HEADERS = [
  '受付日時', '募集ID', '状態', '募集名', '区分', '内容', '日時', '場所', '対象', '定員', '主催'
];

// このURLには誰でも送信できるため、「確認待ち」で保存する。
// サイトに出るのは、運営がシートの「状態」を「公開」に変えた募集だけ
function saveRecruitment(ss, contents) {
  const id = cleanText(contents.id, 60);
  const title = cleanText(contents.title, 120);
  const description = cleanText(contents.description, 1000);
  const date = cleanText(contents.date, 60);
  const capacity = Math.floor(Number(contents.capacity));
  if (!id || !title || !description || !date || !(capacity >= 1)) {
    return { status: 'error', message: '募集の内容が足りません' };
  }
  
  return withLock(function () {
    const sheet = ensureSheet(ss, RECRUITMENT_SHEET, RECRUITMENT_HEADERS);
    if (!hasRow(sheet, { 2: id })) {
      appendTextRow(sheet, [
        nowText(), id, '確認待ち', title, cleanText(contents.category, 60), description, date,
        cleanText(contents.location, 120), cleanText(contents.targetAudience, 120), String(capacity),
        cleanText(contents.organizer, 120)
      ]);
      sheet.getRange(sheet.getLastRow(), 3).setDataValidation(
        SpreadsheetApp.newDataValidation().requireValueInList(['確認待ち', '公開', '終了'], true).build()
      );
    }
    return { status: 'success' };
  });
}

function publicRecruitments(sheet) {
  if (!sheet) return [];
  return sheet.getDataRange().getValues().slice(1).filter(function (row) {
    return row[1] && (row[2] === '公開' || row[2] === '終了');
  }).map(function (row) {
    // シートで日付を打ち直すと、文字ではなく日付として入る
    const date = Object.prototype.toString.call(row[6]) === '[object Date]'
      ? Utilities.formatDate(row[6], 'JST', 'yyyy年M月d日') : String(row[6]);
    return {
      id: String(row[1]), status: row[2] === '公開' ? 'recruiting' : 'closed', title: String(row[3]),
      category: String(row[4]), description: String(row[5]), date: date, location: String(row[7]),
      targetAudience: String(row[8]), capacity: Number(row[9]) || 1, organizer: String(row[10])
    };
  }).reverse();
}

function jsonOutput(value) {
  return ContentService.createTextOutput(JSON.stringify(value)).setMimeType(ContentService.MimeType.JSON);
}

function nowText() {
  return Utilities.formatDate(new Date(), 'JST', 'yyyy/MM/dd HH:mm');
}

function cleanText(value, maxLength) {
  return String(value === undefined || value === null ? '' : value).trim().slice(0, maxLength);
}

// 同時に届いた投票・応募が、同じ行に書き込まれるのを防ぐ
function withLock(work) {
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    const result = work();
    SpreadsheetApp.flush();
    return result;
  } finally {
    lock.releaseLock();
  }
}

function ensureSheet(ss, name, headers) {
  let sheet = ss.getSheetByName(name);
  if (!sheet) sheet = ss.insertSheet(name);
  if (sheet.getLastRow() === 0) {
    sheet.getRange(1, 1, 1, headers.length).setValues([headers]);
    sheet.setFrozenRows(1);
  }
  return sheet;
}

// 先頭に ' を付けて文字列として書く。電話番号の先頭の0が消えることと、
// 「=」で始まる入力が数式として実行されることを防ぐ（' はセルには表示されない）
function appendTextRow(sheet, values) {
  sheet.appendRow(values.map(function (v) { return v === '' ? '' : "'" + v; }));
}

// conditions は { 列番号(1始まり): 値 }
function hasRow(sheet, conditions) {
  return sheet.getDataRange().getValues().slice(1).some(function (row) {
    return Object.keys(conditions).every(function (col) { return String(row[col - 1]) === conditions[col]; });
  });
}

// 列の値ごとの件数。skipColumn が skipValue の行は数えない
function countByColumn(sheet, column, skipColumn, skipValue) {
  const counts = {};
  if (!sheet) return counts;
  sheet.getDataRange().getValues().slice(1).forEach(function (row) {
    const key = String(row[column - 1]);
    if (!key || (skipColumn && String(row[skipColumn - 1]) === skipValue)) return;
    counts[key] = (counts[key] || 0) + 1;
  });
  return counts;
}

// =========================================================
// 3. 毎晩午前3:00 自動定期集計バッチ（Time-driven Trigger）
//    ※ 有償AIを使わず、スプレッドシート上で統計計算＆集約
// =========================================================
function nightlyBatchAnalysisTrigger() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const ideasSheet = ss.getSheetByName('ideas');
  const summarySheet = ss.getSheetByName('summary') || initSummarySheet(ss);
  
  if (!ideasSheet) return;
  
  const data = ideasSheet.getDataRange().getValues();
  if (data.length <= 1) return;
  
  let totalSubmissions = data.length - 1;
  let quickWins = 0;
  let strategic = 0;
  let continuous = 0;
  let longTerm = 0;
  
  const keywordDict = {};
  const targetKeywords = ['白壁', 'カフェ', '高校生', '夜市', '金魚', '歩行者', '空き家', 'イベント', 'Wi-Fi', '自習', '駐車場', 'テラス'];
  targetKeywords.forEach(k => keywordDict[k] = 0);
  
  for (let i = 1; i < data.length; i++) {
    const row = data[i];
    const exp = Number(row[10]) || 50;
    const feas = Number(row[11]) || 50;
    const text = (row[1] + ' ' + row[3]).toString();
    
    // 4象限マトリックス自動判定
    if (exp >= 70 && feas >= 70) quickWins++;
    else if (exp >= 70 && feas < 70) strategic++;
    else if (exp < 70 && feas >= 70) continuous++;
    else longTerm++;
    
    // キーワード頻度カウント
    targetKeywords.forEach(k => {
      if (text.indexOf(k) !== -1) {
        keywordDict[k]++;
      }
    });
  }
  
  // 集計結果の書き込み
  const nowStr = Utilities.formatDate(new Date(), 'JST', 'yyyy/MM/dd HH:mm');
  summarySheet.getRange('A1').setValue('最終実行日時');
  summarySheet.getRange('B1').setValue(nowStr);
  
  summarySheet.getRange('A3:B7').setValues([
    ['総提案数', totalSubmissions],
    ['クイックウィン（即時実行候補）', quickWins],
    ['戦略的重点検討領域', strategic],
    ['低コスト随時改善領域', continuous],
    ['中長期構想領域', longTerm]
  ]);
  
  // キーワードランキング出力
  const kwSorted = Object.keys(keywordDict).map(k => [k, keywordDict[k]]).sort((a, b) => b[1] - a[1]);
  summarySheet.getRange('D1').setValue('頻出キーワード');
  summarySheet.getRange('E1').setValue('出現件数');
  summarySheet.getRange(2, 4, kwSorted.length, 2).setValues(kwSorted);
  
  Logger.log('夜間自動集計バッチが正常に完了しました: ' + nowStr);
}

// ==========================================
// 4. ルールベースの自動スコアリング関数
// ==========================================
function calculateHeuristicScore(item) {
  let exp = 70;
  let feas = 65;
  
  // 年代による重み（若者・高校生提案や子育て世代の加点）
  if (item.ageGroup === 'high_school') exp += 15;
  if (item.ageGroup === 'twenties_thirties') exp += 10;
  
  // カテゴリ別実現性初期値
  if (item.category === 'improvement') feas += 15; // 課題改善は実現性が高い
  if (item.category === 'value_creation') feas += 5;
  
  // キーワードによる補正
  const text = (item.title || '') + ' ' + (item.description || '');
  if (text.includes('実験') || text.includes('テスト') || text.includes('マルシェ')) feas += 10;
  if (text.includes('新設') || text.includes('建設') || text.includes('鉄道')) feas -= 20;
  
  exp = Math.max(10, Math.min(98, exp));
  feas = Math.max(10, Math.min(95, feas));
  
  let zone = 'quick_win';
  if (exp >= 70 && feas >= 70) zone = 'quick_win';
  else if (exp >= 70 && feas < 70) zone = 'strategic_priority';
  else if (exp < 70 && feas >= 70) zone = 'continuous_improvement';
  else zone = 'long_term';
  
  return {
    expectationScore: exp,
    feasibilityScore: feas,
    priorityZone: zone
  };
}

// ==========================================
// 5. 初期シート生成ヘルパー
// ==========================================
function initIdeasSheet(ss) {
  let sheet = ss.getSheetByName('ideas');
  if (!sheet) sheet = ss.insertSheet('ideas');
  sheet.getRange(1, 1, 1, 18).setValues([[
    'ID', 'タイトル', 'カテゴリ', '説明', '投稿者名', '年代属性', '居住地域', 
    '場所名', '緯度', '経度', '住民期待度', '実現可能性', '共感数', '要検討数', 
    'ステータス', '投稿日時', 'タグ', '優先ゾーン'
  ]]);
  sheet.setFrozenRows(1);
  return sheet;
}

function initSummarySheet(ss) {
  let sheet = ss.getSheetByName('summary');
  if (!sheet) sheet = ss.insertSheet('summary');
  return sheet;
}

function getSheetDataAsJson(sheet) {
  const data = sheet.getDataRange().getValues();
  if (data.length <= 1) return [];
  const headers = data[0];
  const results = [];
  
  for (let i = 1; i < data.length; i++) {
    const row = data[i];
    const item = {
      id: row[0],
      title: row[1],
      category: row[2],
      description: row[3],
      authorName: row[4],
      ageGroup: row[5],
      residency: row[6],
      locationName: row[7],
      lat: Number(row[8]),
      lng: Number(row[9]),
      expectationScore: Number(row[10]),
      feasibilityScore: Number(row[11]),
      upvotes: Number(row[12]),
      downvotes: Number(row[13]),
      status: row[14],
      createdAt: row[15],
      tags: row[16] ? row[16].toString().split(',') : [],
      adminAssignedPhase: row[17]
    };
    results.push(item);
  }
  return results;
}
