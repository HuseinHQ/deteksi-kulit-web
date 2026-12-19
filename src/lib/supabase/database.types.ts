// Sementara ditulis manual sesuai supabase/migrations. Timpa dengan hasil generate:
//   bun run db:types
export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type Database = {
  public: {
    Tables: {
      diagnoses: {
        Row: {
          id: string;
          user_id: string;
          image_path: string;
          predicted_class: string;
          confidence: number;
          top_k: Json;
          model_version: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id?: string;
          image_path: string;
          predicted_class: string;
          confidence: number;
          top_k: Json;
          model_version: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          image_path?: string;
          predicted_class?: string;
          confidence?: number;
          top_k?: Json;
          model_version?: string;
          created_at?: string;
        };
        Relationships: [];
      };
    };
    Views: { [_ in never]: never };
    Functions: { [_ in never]: never };
    Enums: { [_ in never]: never };
    CompositeTypes: { [_ in never]: never };
  };
};
