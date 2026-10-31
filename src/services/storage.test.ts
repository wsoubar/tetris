import { describe, expect, it } from 'vitest';
import { loadData, saveData, STORAGE_KEY } from './storage';
import type { StorageLike } from './storage';

function memory(raw: string | null = null): StorageLike {
  const values = new Map<string, string>();
  if (raw !== null) values.set(STORAGE_KEY, raw);
  return { getItem: key => values.get(key) ?? null, setItem: (key, value) => { values.set(key, value); } };
}

describe('persistência local', () => {
  it('retorna preferências e estatísticas iniciais sem dados salvos', () => {
    expect(loadData(memory())).toEqual({
      settings: { sound: true, theme: 'dark', das: 150, arr: 40 },
      totals: { games: 0, lines: 0, pieces: 0, time: 0, best: 0 },
    });
  });

  it('preserva o recorde e as estatísticas após salvar e carregar', () => {
    const storage = memory();
    const data = loadData(storage);
    data.totals = { best: 18640, games: 12, pieces: 420, lines: 87, time: 842137 };
    data.settings = { sound: false, theme: 'light', das: 120, arr: 30 };
    saveData(data, storage);
    expect(loadData(storage)).toEqual(data);
  });

  it.each(['{invalid', 'null', '[]', '42', '"broken"'])('tolera dados corrompidos: %s', raw => {
    expect(loadData(memory(raw))).toEqual(loadData(memory()));
  });

  it('recupera campos válidos sem aceitar tipos errados ou valores negativos', () => {
    const data = loadData(memory(JSON.stringify({
      settings: { sound: 'false', theme: 'invalid', das: -3, arr: '20' },
      totals: { best: 1200, games: -5, lines: '25', time: null, pieces: 17.9 },
    })));
    expect(data.settings).toEqual({ sound: true, theme: 'dark', das: 150, arr: 40 });
    expect(data.totals).toEqual({ best: 1200, games: 0, lines: 0, time: 0, pieces: 17 });
  });

  it('limita DAS e ARR a intervalos seguros', () => {
    expect(loadData(memory('{"settings":{"das":0,"arr":99999}}')).settings)
      .toMatchObject({ das: 50, arr: 200 });
  });

  it('tolera bloqueio de leitura e escrita do armazenamento', () => {
    const unavailable: StorageLike = {
      getItem: () => { throw new Error('SecurityError'); },
      setItem: () => { throw new Error('QuotaExceededError'); },
    };
    expect(loadData(unavailable)).toEqual(loadData(memory()));
    expect(() => saveData(loadData(memory()), unavailable)).not.toThrow();
  });

  it('funciona fora do navegador sem localStorage', () => {
    expect(() => loadData()).not.toThrow();
    expect(() => saveData(loadData())).not.toThrow();
  });

  it('não persiste NaN ou infinito no recorde e nas configurações', () => {
    const storage = memory();
    const data = loadData(storage);
    data.totals.best = Infinity;
    data.totals.time = NaN;
    data.settings.das = Infinity;
    saveData(data, storage);
    expect(loadData(storage).totals.best).toBe(0);
    expect(loadData(storage).totals.time).toBe(0);
    expect(loadData(storage).settings.das).toBe(150);
  });
});
