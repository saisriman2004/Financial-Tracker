import { useCallback, useEffect, useMemo, useState } from 'react';
import { financeApi } from '../services/financeApi';
import type { CategoriesResponse } from '../types/finance';

const FALLBACK: CategoriesResponse = {
  expense: ['Food', 'Groceries', 'Transport', 'Rent', 'Utilities', 'Subscriptions', 'Shopping', 'Entertainment', 'Health', 'Insurance', 'Travel', 'School', 'Fees', 'Transfers', 'Other'],
  income: ['Salary', 'Freelance', 'Refund', 'Gift', 'Investments', 'Transfers', 'Other'],
  custom: [],
  rules: [],
};

/** Default + the user's own custom categories, for category pickers. */
export const useCategories = () => {
  const [data, setData] = useState<CategoriesResponse>(FALLBACK);

  const refresh = useCallback(async () => {
    try {
      setData(await financeApi.categories());
    } catch {
      /* keep defaults */
    }
  }, []);

  useEffect(() => {
    let active = true;
    financeApi.categories().then((result) => { if (active) setData(result); }).catch(() => { /* keep defaults */ });
    return () => { active = false; };
  }, []);

  const all = useMemo(
    () => Array.from(new Set([...data.expense, ...data.income, ...data.custom])),
    [data],
  );

  return { ...data, all, refresh };
};
