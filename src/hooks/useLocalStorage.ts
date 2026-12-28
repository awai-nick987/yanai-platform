import { useEffect, useState } from 'react';

/** この端末に保存しておく値。読み書きできない環境では、画面を開いているあいだだけ保持する */
export const useLocalStorage = <T,>(key: string, initial: T) => {
  const [value, setValue] = useState<T>(() => {
    try {
      const saved = localStorage.getItem(key);
      return saved === null ? initial : (JSON.parse(saved) as T);
    } catch {
      return initial;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // 容量不足やプライベートモードでは保存しない
    }
  }, [key, value]);

  return [value, setValue] as const;
};
