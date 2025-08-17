import { apiService } from './api';
import { UserShopProduct, UserShopData } from '@/types/userShop.types';
import { LANGUAGE_CODE_TO_ID, COUNTRY_NAME_TO_ID } from '@/lib/constants';

export class UserShopService {
  // Get user shop data with assigned products
  async getUserShopData(userId: string) {
    try {
      const query = {
        where: {
          users: +userId
        },
        fields: {
          "0": "username",
          "1": "lastname", 
          "2": "firstname",
          "3": "phone",
          "4": "website",
          "5": "language",
          "6": "company",
          "7": "adress",
          "8": "city",
          "9": "zip",
          "10": "country",
          "11": "tax_id",
          "zugewiesene_produkte": {
            "artikel": []
          }
        }
      };

      const response = await apiService.post<UserShopData[]>('/data/users_shop', query);
      
      return response;
    } catch (error) {
      console.error('Get user shop data error:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to fetch user shop data',
      };
    }
  }

  // Update user shop data
  async updateUserShopData(userShopId: string, updates: {
    lastname?: string;
    firstname?: string;
    phone?: string;
    website?: string;
    language?: string;
    company?: string;
    adress?: string;
    city?: string;
    zip?: string;
    country?: string;
    tax_id?: string;
  }) {
    try {
      // Extract numeric ID from userShopId (e.g., "MB7" -> "7")
      const numericId = userShopId.replace(/[^0-9]/g, '');
      
      // Convert language code to ID (e.g., 'de' -> 1)
      const languageId = updates.language ? LANGUAGE_CODE_TO_ID[updates.language as keyof typeof LANGUAGE_CODE_TO_ID] : undefined;
      
      // Convert country name to ID (e.g., 'Germany' -> 1)
      const countryId = updates.country ? COUNTRY_NAME_TO_ID[updates.country as keyof typeof COUNTRY_NAME_TO_ID] : undefined;

      const payload = {
        fields: {
          ...(updates.lastname !== undefined && { lastname: updates.lastname }),
          ...(updates.firstname !== undefined && { firstname: updates.firstname }),
          ...(updates.phone !== undefined && { phone: updates.phone }),
          ...(updates.website !== undefined && { website: updates.website }),
          ...(languageId !== undefined && { language: languageId }),
          ...(updates.company !== undefined && { company: updates.company }),
          ...(updates.adress !== undefined && { adress: updates.adress }),
          ...(updates.city !== undefined && { city: updates.city }),
          ...(updates.zip !== undefined && { zip: updates.zip }),
          ...(countryId !== undefined && { country: countryId }),
          ...(updates.tax_id !== undefined && { tax_id: updates.tax_id })
        }
      };

      const response = await apiService.patch(`/data/users_shop/${numericId}`, payload);
      
      return response;
    } catch (error) {
      console.error('Update user shop data error:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to update user shop data',
      };
    }
  }
}

export const userShopService = new UserShopService();

// Re-export types for convenience
export type { UserShopProduct, UserShopData } from '@/types/userShop.types';