// User Shop specific types

export interface UserShopProduct {
  id: string;
  artikelname_de: string;
  artikelname_fr?: string;
  vk_preis_b2b: number;
  artikel_nr_gourmet_b2b: number;
  beschreibung_de?: string;
  beschreibung_fr?: string;
  bild?: string;
  image_url?: string; // New field for direct image URL
  einheit?: number;
  gewicht_einheit_kg?: string;
  ek_preis?: number;
  artikel_nr_haendler?: string;
  artikelname_haendler?: string;
  lieferant?: { id: string };
  mwstprozentsatz?: number;
  artikel_art?: number | string;
  menge_von_diesem_artikel_bestellt_gesamt?: string;
  kunden_auflistung?: string;
  weitere_informationen?: string;
}

export interface UserShopData {
  id: string;
  md: number;
  users_shop: {
    username: string;
    lastname?: string;
    firstname?: string;
    phone?: string;
    website?: string;
    language?: number;
    company?: string;
    adress?: string;
    city?: string;
    zip?: string;
    country?: number;
    tax_id?: string;
    zugewiesene_produkte: Array<{
      id: string;
      users_shop: { id: string };
      artikel: UserShopProduct[];
    }>;
  };
}

export interface UserShopQuery {
  where: {
    users: string;
  };
  fields: {
    "0": string;
    "1": string;
    "2": string;
    "zugewiesene_produkte": {
      "artikel": never[];
    };
  };
}