export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export type Database = {
  public: {
    Tables: {
      calendar_events: {
        Row: {
          created_at: string;
          ends_at: string;
          id: string;
          location: string | null;
          notes: string | null;
          remind_at: string | null;
          reminder_acknowledged_at: string | null;
          reminder_minutes_before: number | null;
          routine_id: string | null;
          starts_at: string;
          status: Database["public"]["Enums"]["calendar_event_status"];
          title: string;
          updated_at: string;
          user_id: string;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          ends_at: string;
          id?: string;
          location?: string | null;
          notes?: string | null;
          remind_at?: string | null;
          reminder_acknowledged_at?: string | null;
          reminder_minutes_before?: number | null;
          routine_id?: string | null;
          starts_at: string;
          status?: Database["public"]["Enums"]["calendar_event_status"];
          title: string;
          updated_at?: string;
          user_id?: string;
        };
        Update: {
          created_at?: string;
          ends_at?: string;
          id?: string;
          location?: string | null;
          notes?: string | null;
          remind_at?: string | null;
          reminder_acknowledged_at?: string | null;
          reminder_minutes_before?: number | null;
          routine_id?: string | null;
          starts_at?: string;
          status?: Database["public"]["Enums"]["calendar_event_status"];
          title?: string;
          updated_at?: string;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "calendar_events_routine_id_user_id_fkey";
            columns: ["routine_id", "user_id"];
            isOneToOne: false;
            referencedRelation: "routines";
            referencedColumns: ["id", "user_id"];
          },
        ];
      };
      exercise_logs: {
        Row: {
          created_at: string;
          exercise_id: string;
          id: string;
          notes: string | null;
          performed_on: string;
          repetitions: number;
          sets: number;
          updated_at: string;
          user_id: string;
          weight: number | null;
          weight_unit: Database["public"]["Enums"]["weight_unit"];
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          exercise_id: string;
          id?: string;
          notes?: string | null;
          performed_on: string;
          repetitions: number;
          sets: number;
          updated_at?: string;
          user_id?: string;
          weight?: number | null;
          weight_unit?: Database["public"]["Enums"]["weight_unit"];
        };
        Update: {
          created_at?: string;
          exercise_id?: string;
          id?: string;
          notes?: string | null;
          performed_on?: string;
          repetitions?: number;
          sets?: number;
          updated_at?: string;
          user_id?: string;
          weight?: number | null;
          weight_unit?: Database["public"]["Enums"]["weight_unit"];
        };
        Relationships: [
          {
            foreignKeyName: "exercise_logs_exercise_id_user_id_fkey";
            columns: ["exercise_id", "user_id"];
            isOneToOne: false;
            referencedRelation: "exercises";
            referencedColumns: ["id", "user_id"];
          },
        ];
      };
      exercises: {
        Row: {
          created_at: string;
          difficulty: Database["public"]["Enums"]["exercise_difficulty"] | null;
          id: string;
          muscle_groups: string[];
          name: string;
          notes: string | null;
          updated_at: string;
          user_id: string;
          video_path: string | null;
          video_url: string | null;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          difficulty?: Database["public"]["Enums"]["exercise_difficulty"] | null;
          id?: string;
          muscle_groups?: string[];
          name: string;
          notes?: string | null;
          updated_at?: string;
          user_id?: string;
          video_path?: string | null;
          video_url?: string | null;
        };
        Update: {
          created_at?: string;
          difficulty?: Database["public"]["Enums"]["exercise_difficulty"] | null;
          id?: string;
          muscle_groups?: string[];
          name?: string;
          notes?: string | null;
          updated_at?: string;
          user_id?: string;
          video_path?: string | null;
          video_url?: string | null;
        };
        Relationships: [];
      };
      paper_routines: {
        Row: {
          created_at: string;
          height: number;
          id: string;
          routine_date: string;
          size_bytes: number;
          title: string;
          updated_at: string;
          user_id: string;
          width: number;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          height: number;
          id?: string;
          routine_date: string;
          size_bytes: number;
          title: string;
          updated_at?: string;
          user_id?: string;
          width: number;
        };
        Update: {
          created_at?: string;
          height?: number;
          id?: string;
          routine_date?: string;
          size_bytes?: number;
          title?: string;
          updated_at?: string;
          user_id?: string;
          width?: number;
        };
        Relationships: [];
      };
      profiles: {
        Row: {
          created_at: string;
          display_name: string | null;
          id: string;
          time_zone: string;
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          display_name?: string | null;
          id: string;
          time_zone?: string;
          updated_at?: string;
        };
        Update: {
          created_at?: string;
          display_name?: string | null;
          id?: string;
          time_zone?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      rate_limit_counters: {
        Row: {
          request_count: number;
          scope: string;
          user_id: string;
          window_start: string;
        };
        ComputedFields: never;
        Insert: {
          request_count?: number;
          scope: string;
          user_id: string;
          window_start: string;
        };
        Update: {
          request_count?: number;
          scope?: string;
          user_id?: string;
          window_start?: string;
        };
        Relationships: [
          {
            foreignKeyName: "rate_limit_counters_scope_fkey";
            columns: ["scope"];
            isOneToOne: false;
            referencedRelation: "rate_limit_scopes";
            referencedColumns: ["scope"];
          },
        ];
      };
      rate_limit_scopes: {
        Row: {
          description: string;
          max_requests: number;
          scope: string;
          window_seconds: number;
        };
        ComputedFields: never;
        Insert: {
          description?: string;
          max_requests: number;
          scope: string;
          window_seconds: number;
        };
        Update: {
          description?: string;
          max_requests?: number;
          scope?: string;
          window_seconds?: number;
        };
        Relationships: [];
      };
      routine_exercises: {
        Row: {
          created_at: string;
          exercise_id: string;
          id: string;
          notes: string | null;
          position: number;
          repetitions: number | null;
          rest_seconds: number | null;
          routine_id: string;
          sets: number | null;
          updated_at: string;
          user_id: string;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          exercise_id: string;
          id?: string;
          notes?: string | null;
          position?: number;
          repetitions?: number | null;
          rest_seconds?: number | null;
          routine_id: string;
          sets?: number | null;
          updated_at?: string;
          user_id?: string;
        };
        Update: {
          created_at?: string;
          exercise_id?: string;
          id?: string;
          notes?: string | null;
          position?: number;
          repetitions?: number | null;
          rest_seconds?: number | null;
          routine_id?: string;
          sets?: number | null;
          updated_at?: string;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "routine_exercises_exercise_id_user_id_fkey";
            columns: ["exercise_id", "user_id"];
            isOneToOne: false;
            referencedRelation: "exercises";
            referencedColumns: ["id", "user_id"];
          },
          {
            foreignKeyName: "routine_exercises_routine_id_user_id_fkey";
            columns: ["routine_id", "user_id"];
            isOneToOne: false;
            referencedRelation: "routines";
            referencedColumns: ["id", "user_id"];
          },
        ];
      };
      routines: {
        Row: {
          created_at: string;
          description: string | null;
          id: string;
          name: string;
          updated_at: string;
          user_id: string;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          description?: string | null;
          id?: string;
          name: string;
          updated_at?: string;
          user_id?: string;
        };
        Update: {
          created_at?: string;
          description?: string | null;
          id?: string;
          name?: string;
          updated_at?: string;
          user_id?: string;
        };
        Relationships: [];
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      consume_rate_limit: { Args: { p_scope: string }; Returns: boolean };
      is_valid_time_zone: { Args: { p_time_zone: string }; Returns: boolean };
      mfa_requirement_met: { Args: Record<PropertyKey, never>; Returns: boolean };
      reorder_routine_exercises: {
        Args: { p_ordered_ids: string[]; p_routine_id: string };
        Returns: undefined;
      };
    };
    Enums: {
      calendar_event_status: "pending" | "done" | "cancelled";
      exercise_difficulty: "beginner" | "intermediate" | "advanced";
      weight_unit: "kg" | "lb";
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
};

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">;

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">];

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R;
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] & DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R;
      }
      ? R
      : never
    : never;

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    keyof DefaultSchema["Tables"] | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I;
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I;
      }
      ? I
      : never
    : never;

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    keyof DefaultSchema["Tables"] | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U;
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U;
      }
      ? U
      : never
    : never;

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    keyof DefaultSchema["Enums"] | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never;

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    keyof DefaultSchema["CompositeTypes"] | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never;

export const Constants = {
  public: {
    Enums: {
      calendar_event_status: ["pending", "done", "cancelled"],
      exercise_difficulty: ["beginner", "intermediate", "advanced"],
      weight_unit: ["kg", "lb"],
    },
  },
} as const;
