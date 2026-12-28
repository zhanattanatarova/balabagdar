export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "17.1"
  }
  public: {
    Tables: {
      announcements: {
        Row: {
          age_max: number | null
          age_min: number | null
          body: string
          category: string
          city: string
          club_id: string | null
          created_at: string
          deal_until: string | null
          discount_text: string | null
          event_date: string | null
          event_end_date: string | null
          event_kind: string | null
          expires_at: string
          id: string
          image_url: string | null
          is_approved: boolean
          is_free: boolean | null
          is_promoted: boolean
          name: string
          phone: string
          price_from: number | null
          public_phone: string | null
          season: string | null
          source_label: string | null
          source_url: string | null
          title: string
          updated_at: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          age_max?: number | null
          age_min?: number | null
          body?: string
          category?: string
          city?: string
          club_id?: string | null
          created_at?: string
          deal_until?: string | null
          discount_text?: string | null
          event_date?: string | null
          event_end_date?: string | null
          event_kind?: string | null
          expires_at?: string
          id?: string
          image_url?: string | null
          is_approved?: boolean
          is_free?: boolean | null
          is_promoted?: boolean
          name?: string
          phone?: string
          price_from?: number | null
          public_phone?: string | null
          season?: string | null
          source_label?: string | null
          source_url?: string | null
          title: string
          updated_at?: string
          user_id?: string | null
        }
        Update: {
          age_max?: number | null
          age_min?: number | null
          body?: string
          category?: string
          city?: string
          club_id?: string | null
          created_at?: string
          deal_until?: string | null
          discount_text?: string | null
          event_date?: string | null
          event_end_date?: string | null
          event_kind?: string | null
          expires_at?: string
          id?: string
          image_url?: string | null
          is_approved?: boolean
          is_free?: boolean | null
          is_promoted?: boolean
          name?: string
          phone?: string
          price_from?: number | null
          public_phone?: string | null
          season?: string | null
          source_label?: string | null
          source_url?: string | null
          title?: string
          updated_at?: string
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "announcements_club_id_fkey"
            columns: ["club_id"]
            isOneToOne: false
            referencedRelation: "clubs"
            referencedColumns: ["id"]
          },
        ]
      }
      articles: {
        Row: {
          body: string
          cover_url: string | null
          created_at: string
          excerpt: string | null
          id: string
          is_published: boolean
          published_at: string | null
          slug: string
          tags: string[]
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          body?: string
          cover_url?: string | null
          created_at?: string
          excerpt?: string | null
          id?: string
          is_published?: boolean
          published_at?: string | null
          slug: string
          tags?: string[]
          title: string
          updated_at?: string
        }
        Update: {
          body?: string
          cover_url?: string | null
          created_at?: string
          excerpt?: string | null
          id?: string
          is_published?: boolean
          published_at?: string | null
          slug?: string
          tags?: string[]
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      bookings: {
        Row: {
          booking_date: string
          child_age: number | null
          child_name: string | null
          club_id: string
          created_at: string
          id: string
          message: string | null
          phone: string | null
          schedule_id: string | null
          status: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          booking_date: string
          child_age?: number | null
          child_name?: string | null
          club_id: string
          created_at?: string
          id?: string
          message?: string | null
          phone?: string | null
          schedule_id?: string | null
          status?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          booking_date?: string
          child_age?: number | null
          child_name?: string | null
          club_id?: string
          created_at?: string
          id?: string
          message?: string | null
          phone?: string | null
          schedule_id?: string | null
          status?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "bookings_club_id_fkey"
            columns: ["club_id"]
            isOneToOne: false
            referencedRelation: "clubs"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "bookings_schedule_id_fkey"
            columns: ["schedule_id"]
            isOneToOne: false
            referencedRelation: "club_schedules"
            referencedColumns: ["id"]
          },
        ]
      }
      club_events: {
        Row: {
          club_id: string
          created_at: string
          event_type: string
          id: string
        }
        ComputedFields: never
        Insert: {
          club_id: string
          created_at?: string
          event_type: string
          id?: string
        }
        Update: {
          club_id?: string
          created_at?: string
          event_type?: string
          id?: string
        }
        Relationships: [
          {
            foreignKeyName: "club_events_club_id_fkey"
            columns: ["club_id"]
            isOneToOne: false
            referencedRelation: "clubs"
            referencedColumns: ["id"]
          },
        ]
      }
      club_schedules: {
        Row: {
          club_id: string
          created_at: string
          day_of_week: number
          end_time: string
          id: string
          max_slots: number | null
          start_time: string
        }
        ComputedFields: never
        Insert: {
          club_id: string
          created_at?: string
          day_of_week: number
          end_time: string
          id?: string
          max_slots?: number | null
          start_time: string
        }
        Update: {
          club_id?: string
          created_at?: string
          day_of_week?: number
          end_time?: string
          id?: string
          max_slots?: number | null
          start_time?: string
        }
        Relationships: [
          {
            foreignKeyName: "club_schedules_club_id_fkey"
            columns: ["club_id"]
            isOneToOne: false
            referencedRelation: "clubs"
            referencedColumns: ["id"]
          },
        ]
      }
      club_view_marks: {
        Row: {
          club_id: string
          day: string
          visitor_hash: string
        }
        ComputedFields: never
        Insert: {
          club_id: string
          day?: string
          visitor_hash: string
        }
        Update: {
          club_id?: string
          day?: string
          visitor_hash?: string
        }
        Relationships: []
      }
      clubs: {
        Row: {
          address: string | null
          age_max: number | null
          age_min: number | null
          age_source: string | null
          avatar_url: string | null
          categories: string[]
          category: string
          city: string
          created_at: string
          description_en: string | null
          description_kz: string | null
          description_ru: string | null
          gallery: string[] | null
          id: string
          instagram: string | null
          is_active: boolean | null
          latitude: number | null
          longitude: number | null
          name_en: string | null
          name_kz: string | null
          name_ru: string
          phone: string | null
          price_currency: string | null
          price_from: number | null
          rating: number | null
          reviews_count: number | null
          telegram: string | null
          twogis_checked_at: string | null
          twogis_rating: number | null
          twogis_reviews_count: number | null
          twogis_url: string | null
          updated_at: string
          user_id: string
          views_count: number
          whatsapp: string | null
        }
        ComputedFields: never
        Insert: {
          address?: string | null
          age_max?: number | null
          age_min?: number | null
          age_source?: string | null
          avatar_url?: string | null
          categories?: string[]
          category?: string
          city?: string
          created_at?: string
          description_en?: string | null
          description_kz?: string | null
          description_ru?: string | null
          gallery?: string[] | null
          id?: string
          instagram?: string | null
          is_active?: boolean | null
          latitude?: number | null
          longitude?: number | null
          name_en?: string | null
          name_kz?: string | null
          name_ru?: string
          phone?: string | null
          price_currency?: string | null
          price_from?: number | null
          rating?: number | null
          reviews_count?: number | null
          telegram?: string | null
          twogis_checked_at?: string | null
          twogis_rating?: number | null
          twogis_reviews_count?: number | null
          twogis_url?: string | null
          updated_at?: string
          user_id: string
          views_count?: number
          whatsapp?: string | null
        }
        Update: {
          address?: string | null
          age_max?: number | null
          age_min?: number | null
          age_source?: string | null
          avatar_url?: string | null
          categories?: string[]
          category?: string
          city?: string
          created_at?: string
          description_en?: string | null
          description_kz?: string | null
          description_ru?: string | null
          gallery?: string[] | null
          id?: string
          instagram?: string | null
          is_active?: boolean | null
          latitude?: number | null
          longitude?: number | null
          name_en?: string | null
          name_kz?: string | null
          name_ru?: string
          phone?: string | null
          price_currency?: string | null
          price_from?: number | null
          rating?: number | null
          reviews_count?: number | null
          telegram?: string | null
          twogis_checked_at?: string | null
          twogis_rating?: number | null
          twogis_reviews_count?: number | null
          twogis_url?: string | null
          updated_at?: string
          user_id?: string
          views_count?: number
          whatsapp?: string | null
        }
        Relationships: []
      }
      collections: {
        Row: {
          club_ids: string[]
          cover_emoji: string | null
          created_at: string
          description_en: string | null
          description_kz: string | null
          description_ru: string | null
          event_ids: string[]
          id: string
          is_active: boolean
          rule_json: Json | null
          slug: string
          sort: number
          title_en: string | null
          title_kz: string | null
          title_ru: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          club_ids?: string[]
          cover_emoji?: string | null
          created_at?: string
          description_en?: string | null
          description_kz?: string | null
          description_ru?: string | null
          event_ids?: string[]
          id?: string
          is_active?: boolean
          rule_json?: Json | null
          slug: string
          sort?: number
          title_en?: string | null
          title_kz?: string | null
          title_ru: string
          updated_at?: string
        }
        Update: {
          club_ids?: string[]
          cover_emoji?: string | null
          created_at?: string
          description_en?: string | null
          description_kz?: string | null
          description_ru?: string | null
          event_ids?: string[]
          id?: string
          is_active?: boolean
          rule_json?: Json | null
          slug?: string
          sort?: number
          title_en?: string | null
          title_kz?: string | null
          title_ru?: string
          updated_at?: string
        }
        Relationships: []
      }
      otp_rate_events: {
        Row: {
          created_at: string
          id: number
          kind: string
          subject: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: number
          kind: string
          subject: string
        }
        Update: {
          created_at?: string
          id?: number
          kind?: string
          subject?: string
        }
        Relationships: []
      }
      outreach_leads: {
        Row: {
          category: string | null
          city: string
          club_id: string | null
          consent_at: string | null
          consent_text: string | null
          created_at: string
          followup_sent_at: string | null
          id: string
          instagram: string | null
          message: string | null
          name: string
          note: string | null
          phone: string | null
          sent_at: string | null
          source_url: string | null
          status: string
          twogis_url: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          category?: string | null
          city: string
          club_id?: string | null
          consent_at?: string | null
          consent_text?: string | null
          created_at?: string
          followup_sent_at?: string | null
          id?: string
          instagram?: string | null
          message?: string | null
          name: string
          note?: string | null
          phone?: string | null
          sent_at?: string | null
          source_url?: string | null
          status?: string
          twogis_url?: string | null
          updated_at?: string
        }
        Update: {
          category?: string | null
          city?: string
          club_id?: string | null
          consent_at?: string | null
          consent_text?: string | null
          created_at?: string
          followup_sent_at?: string | null
          id?: string
          instagram?: string | null
          message?: string | null
          name?: string
          note?: string | null
          phone?: string | null
          sent_at?: string | null
          source_url?: string | null
          status?: string
          twogis_url?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "outreach_leads_club_id_fkey"
            columns: ["club_id"]
            isOneToOne: false
            referencedRelation: "clubs"
            referencedColumns: ["id"]
          },
        ]
      }
      phone_verifications: {
        Row: {
          attempts: number
          code: string
          code_hash: string | null
          consumed_at: string | null
          created_at: string
          expires_at: string
          id: string
          phone: string
          purpose: string
          telegram_chat_id: string | null
          verified: boolean
        }
        ComputedFields: never
        Insert: {
          attempts?: number
          code?: string
          code_hash?: string | null
          consumed_at?: string | null
          created_at?: string
          expires_at?: string
          id?: string
          phone: string
          purpose?: string
          telegram_chat_id?: string | null
          verified?: boolean
        }
        Update: {
          attempts?: number
          code?: string
          code_hash?: string | null
          consumed_at?: string | null
          created_at?: string
          expires_at?: string
          id?: string
          phone?: string
          purpose?: string
          telegram_chat_id?: string | null
          verified?: boolean
        }
        Relationships: []
      }
      profiles: {
        Row: {
          avatar_url: string | null
          created_at: string
          display_name: string | null
          id: string
          phone: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          avatar_url?: string | null
          created_at?: string
          display_name?: string | null
          id?: string
          phone: string
          updated_at?: string
          user_id: string
        }
        Update: {
          avatar_url?: string | null
          created_at?: string
          display_name?: string | null
          id?: string
          phone?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      review_reports: {
        Row: {
          created_at: string
          id: string
          reason: string | null
          review_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          reason?: string | null
          review_id: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          reason?: string | null
          review_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "review_reports_review_id_fkey"
            columns: ["review_id"]
            isOneToOne: false
            referencedRelation: "reviews"
            referencedColumns: ["id"]
          },
        ]
      }
      reviews: {
        Row: {
          author_name: string | null
          club_id: string
          comment: string
          created_at: string
          id: string
          is_hidden: boolean
          rating: number
          reports_count: number
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          author_name?: string | null
          club_id: string
          comment?: string
          created_at?: string
          id?: string
          is_hidden?: boolean
          rating: number
          reports_count?: number
          updated_at?: string
          user_id: string
        }
        Update: {
          author_name?: string | null
          club_id?: string
          comment?: string
          created_at?: string
          id?: string
          is_hidden?: boolean
          rating?: number
          reports_count?: number
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "reviews_club_id_fkey"
            columns: ["club_id"]
            isOneToOne: false
            referencedRelation: "clubs"
            referencedColumns: ["id"]
          },
        ]
      }
      telegram_phone_links: {
        Row: {
          phone: string
          telegram_chat_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          phone: string
          telegram_chat_id: string
          updated_at?: string
        }
        Update: {
          phone?: string
          telegram_chat_id?: string
          updated_at?: string
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
      videos: {
        Row: {
          center_id: string | null
          city: string
          cover_url: string | null
          created_at: string
          id: string
          instagram_url: string
          is_published: boolean
          sort_order: number
          title: string | null
        }
        ComputedFields: never
        Insert: {
          center_id?: string | null
          city: string
          cover_url?: string | null
          created_at?: string
          id?: string
          instagram_url: string
          is_published?: boolean
          sort_order?: number
          title?: string | null
        }
        Update: {
          center_id?: string | null
          city?: string
          cover_url?: string | null
          created_at?: string
          id?: string
          instagram_url?: string
          is_published?: boolean
          sort_order?: number
          title?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "videos_center_id_fkey"
            columns: ["center_id"]
            isOneToOne: false
            referencedRelation: "clubs"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      announcements_public: {
        Row: {
          age_max: number | null
          age_min: number | null
          body: string | null
          category: string | null
          city: string | null
          club_id: string | null
          created_at: string | null
          deal_until: string | null
          discount_text: string | null
          event_date: string | null
          event_end_date: string | null
          event_kind: string | null
          expires_at: string | null
          id: string | null
          image_url: string | null
          is_free: boolean | null
          is_promoted: boolean | null
          name: string | null
          price_from: number | null
          public_phone: string | null
          season: string | null
          source_label: string | null
          source_url: string | null
          title: string | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          age_max?: number | null
          age_min?: number | null
          body?: string | null
          category?: string | null
          city?: string | null
          club_id?: string | null
          created_at?: string | null
          deal_until?: string | null
          discount_text?: string | null
          event_date?: string | null
          event_end_date?: string | null
          event_kind?: string | null
          expires_at?: string | null
          id?: string | null
          image_url?: string | null
          is_free?: boolean | null
          is_promoted?: boolean | null
          name?: string | null
          price_from?: number | null
          public_phone?: string | null
          season?: string | null
          source_label?: string | null
          source_url?: string | null
          title?: string | null
          user_id?: string | null
        }
        Update: {
          age_max?: number | null
          age_min?: number | null
          body?: string | null
          category?: string | null
          city?: string | null
          club_id?: string | null
          created_at?: string | null
          deal_until?: string | null
          discount_text?: string | null
          event_date?: string | null
          event_end_date?: string | null
          event_kind?: string | null
          expires_at?: string | null
          id?: string | null
          image_url?: string | null
          is_free?: boolean | null
          is_promoted?: boolean | null
          name?: string | null
          price_from?: number | null
          public_phone?: string | null
          season?: string | null
          source_label?: string | null
          source_url?: string | null
          title?: string | null
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "announcements_club_id_fkey"
            columns: ["club_id"]
            isOneToOne: false
            referencedRelation: "clubs"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Functions: {
      admin_list_users: {
        Args: Record<PropertyKey, never>
        Returns: {
          created_at: string
          display_name: string
          last_sign_in_at: string
          phone: string
          roles: string[]
          user_id: string
        }[]
      }
      club_event_stats: {
        Args: { _from: string; _to: string }
        Returns: {
          calls: number
          club_id: string
          instagram: number
          views: number
          whatsapp: number
        }[]
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      increment_club_views: { Args: { _club_id: string }; Returns: undefined }
      log_club_event: {
        Args: { _club_id: string; _event_type: string }
        Returns: undefined
      }
      otp_invalidate: { Args: { _phone: string }; Returns: undefined }
      otp_issue: {
        Args: { _hash: string; _phone: string; _purpose: string }
        Returns: string
      }
      otp_record_failure: { Args: { _phone: string }; Returns: undefined }
      otp_send_allowed: { Args: { _phone: string }; Returns: Json }
      otp_verify: {
        Args: { _hash: string; _phone: string; _purpose: string }
        Returns: Json
      }
      otp_verify_allowed: {
        Args: { _ip: string; _phone: string }
        Returns: boolean
      }
      record_club_view: {
        Args: { _club_id: string; _visitor_hash: string }
        Returns: boolean
      }
    }
    Enums: {
      app_role: "parent" | "club_owner" | "admin"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      app_role: ["parent", "club_owner", "admin"],
    },
  },
} as const
