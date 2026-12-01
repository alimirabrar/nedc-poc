declare module "oracledb" {
  export const OUT_FORMAT_OBJECT: number;
  export const thin: boolean;
  export const versionString: string;
  export let outFormat: number;

  export type BindParameters = any[] | Record<string, any>;

  export interface ExecuteOptions {
    outFormat?: number;
    autoCommit?: boolean;
  }

  export interface Result<T = any> {
    rows?: T[];
    rowsAffected?: number;
  }

  export interface Connection {
    callTimeout: number;
    execute<T = any>(sql: string, bindParams?: BindParameters, options?: ExecuteOptions): Promise<Result<T>>;
    close(): Promise<void>;
  }

  export interface PoolAttributes {
    user: string;
    password: string;
    connectString: string;
    poolMin?: number;
    poolMax?: number;
    poolIncrement?: number;
    connectTimeout?: number;
  }

  export interface Pool {
    getConnection(): Promise<Connection>;
    close(drainTime?: number): Promise<void>;
  }

  export function createPool(poolAttrs: PoolAttributes): Promise<Pool>;
  export function getConnection(connAttrs: {
    user: string;
    password: string;
    connectString: string;
    connectTimeout?: number;
  }): Promise<Connection>;
}
