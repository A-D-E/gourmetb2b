// Data service layer for database operations
import { apiService, DatabaseQuery, DatabaseResponse } from './api';

export class DataService {
  
  async getTableData(table: string, query: DatabaseQuery = {}): Promise<DatabaseResponse<unknown>> {
    return apiService.queryDatabase(table, query);
  }

  async getRecordById(table: string, id: string | number): Promise<DatabaseResponse<unknown>> {
    return apiService.getById(table, id);
  }

  // Batch operations
  async getMultipleRecords(queries: Array<{ table: string; query: DatabaseQuery }>): Promise<DatabaseResponse<unknown>[]> {
    const promises = queries.map(({ table, query }) => 
      this.getTableData(table, query)
    );
    
    try {
      return await Promise.all(promises);
    } catch (error) {
      console.error('Batch operation failed:', error);
      throw error;
    }
  }
}

export const dataService = new DataService();