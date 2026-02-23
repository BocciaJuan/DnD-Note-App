declare module 'sql.js' {
  export interface SqlJsStatic {
    Database: typeof Database;
  }

  export interface QueryExecResult {
    columns: string[];
    values: unknown[][];
  }

  export interface SqlValue {
    [key: string]: unknown;
  }

  export class Database {
    constructor(data?: ArrayLike<number>);
    run(sql: string, params?: SqlValue): Database;
    exec(sql: string): QueryExecResult[];
    export(): Uint8Array;
    close(): void;
    prepare(sql: string): Statement;
  }

  export class Statement {
    bind(params?: SqlValue): boolean;
    step(): boolean;
    getAsObject(): SqlValue;
    free(): boolean;
    reset(): void;
  }

  export interface InitSqlJsOptions {
    locateFile?: (file: string) => string;
  }

  export default function initSqlJs(options?: InitSqlJsOptions): Promise<SqlJsStatic>;
}
