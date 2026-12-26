export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  public: {
    Tables: {
      audit_log: {
        Row: {
          action: string
          actor_id: string | null
          created_at: string
          id: string
          ip_address: unknown
          new_value: Json | null
          old_value: Json | null
          record_id: string | null
          table_name: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          action: string
          actor_id?: string | null
          created_at?: string
          id?: string
          ip_address?: unknown
          new_value?: Json | null
          old_value?: Json | null
          record_id?: string | null
          table_name: string
          updated_at?: string
        }
        Update: {
          action?: string
          actor_id?: string | null
          created_at?: string
          id?: string
          ip_address?: unknown
          new_value?: Json | null
          old_value?: Json | null
          record_id?: string | null
          table_name?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "audit_log_actor_id_fkey"
            columns: ["actor_id"]
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      gate_events: {
        Row: {
          client_event_id: string
          corrects_event_id: string | null
          created_at: string
          device_time: string | null
          direction: string
          gate_id: string
          hostel_id: string
          id: string
          is_late: boolean
          method: string
          reason: string | null
          recorded_by: string
          server_time: string
          student_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          client_event_id: string
          corrects_event_id?: string | null
          created_at?: string
          device_time?: string | null
          direction: string
          gate_id: string
          hostel_id: string
          id?: string
          is_late?: boolean
          method: string
          reason?: string | null
          recorded_by: string
          server_time?: string
          student_id: string
          updated_at?: string
        }
        Update: {
          client_event_id?: string
          corrects_event_id?: string | null
          created_at?: string
          device_time?: string | null
          direction?: string
          gate_id?: string
          hostel_id?: string
          id?: string
          is_late?: boolean
          method?: string
          reason?: string | null
          recorded_by?: string
          server_time?: string
          student_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "gate_events_corrects_event_id_fkey"
            columns: ["corrects_event_id"]
            referencedRelation: "gate_events"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "gate_events_gate_id_hostel_id_fkey"
            columns: ["gate_id", "hostel_id"]
            referencedRelation: "gates"
            referencedColumns: ["id", "hostel_id"]
          },
          {
            foreignKeyName: "gate_events_hostel_id_fkey"
            columns: ["hostel_id"]
            referencedRelation: "hostels"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "gate_events_recorded_by_fkey"
            columns: ["recorded_by"]
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "gate_events_student_id_fkey"
            columns: ["student_id"]
            referencedRelation: "students"
            referencedColumns: ["id"]
          },
        ]
      }
      gate_secrets: {
        Row: {
          created_at: string
          gate_id: string
          id: string
          secret: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          gate_id: string
          id?: string
          secret?: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          gate_id?: string
          id?: string
          secret?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "gate_secrets_gate_id_fkey"
            columns: ["gate_id"]
            referencedRelation: "gates"
            referencedColumns: ["id"]
          },
        ]
      }
      gates: {
        Row: {
          created_at: string
          hostel_id: string
          id: string
          is_active: boolean
          name: string
          qr_mode: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          hostel_id: string
          id?: string
          is_active?: boolean
          name: string
          qr_mode?: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          hostel_id?: string
          id?: string
          is_active?: boolean
          name?: string
          qr_mode?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "gates_hostel_id_fkey"
            columns: ["hostel_id"]
            referencedRelation: "hostels"
            referencedColumns: ["id"]
          },
        ]
      }
      hostel_staff: {
        Row: {
          created_at: string
          from_date: string
          hostel_id: string
          id: string
          post: string
          staff_id: string
          to_date: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          from_date?: string
          hostel_id: string
          id?: string
          post: string
          staff_id: string
          to_date?: string | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          from_date?: string
          hostel_id?: string
          id?: string
          post?: string
          staff_id?: string
          to_date?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "hostel_staff_hostel_id_fkey"
            columns: ["hostel_id"]
            referencedRelation: "hostels"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "hostel_staff_staff_id_fkey"
            columns: ["staff_id"]
            referencedRelation: "staff"
            referencedColumns: ["id"]
          },
        ]
      }
      hostels: {
        Row: {
          code: string
          created_at: string
          curfew_time: string
          id: string
          is_active: boolean
          name: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          code: string
          created_at?: string
          curfew_time?: string
          id?: string
          is_active?: boolean
          name: string
          updated_at?: string
        }
        Update: {
          code?: string
          created_at?: string
          curfew_time?: string
          id?: string
          is_active?: boolean
          name?: string
          updated_at?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          code: string
          created_at: string
          email: string
          full_name: string
          id: string
          is_active: boolean
          phone: string
          photo_path: string | null
          role: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          code: string
          created_at?: string
          email: string
          full_name: string
          id: string
          is_active?: boolean
          phone: string
          photo_path?: string | null
          role: string
          updated_at?: string
        }
        Update: {
          code?: string
          created_at?: string
          email?: string
          full_name?: string
          id?: string
          is_active?: boolean
          phone?: string
          photo_path?: string | null
          role?: string
          updated_at?: string
        }
        Relationships: []
      }
      rooms: {
        Row: {
          block: string
          capacity: number
          created_at: string
          floor: number | null
          hostel_id: string
          id: string
          room_number: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          block?: string
          capacity: number
          created_at?: string
          floor?: number | null
          hostel_id: string
          id?: string
          room_number: string
          updated_at?: string
        }
        Update: {
          block?: string
          capacity?: number
          created_at?: string
          floor?: number | null
          hostel_id?: string
          id?: string
          room_number?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "rooms_hostel_id_fkey"
            columns: ["hostel_id"]
            referencedRelation: "hostels"
            referencedColumns: ["id"]
          },
        ]
      }
      staff: {
        Row: {
          created_at: string
          designation: string | null
          employee_id: string | null
          id: string
          profile_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          designation?: string | null
          employee_id?: string | null
          id?: string
          profile_id: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          designation?: string | null
          employee_id?: string | null
          id?: string
          profile_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "staff_profile_id_fkey"
            columns: ["profile_id"]
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      students: {
        Row: {
          admission_year: number | null
          branch: string | null
          course: string | null
          created_at: string
          date_of_birth: string | null
          guardian_name: string | null
          guardian_phone: string | null
          hostel_id: string
          id: string
          presence: string | null
          profile_id: string
          roll_no: string | null
          room_id: string
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          admission_year?: number | null
          branch?: string | null
          course?: string | null
          created_at?: string
          date_of_birth?: string | null
          guardian_name?: string | null
          guardian_phone?: string | null
          hostel_id: string
          id?: string
          presence?: string | null
          profile_id: string
          roll_no?: string | null
          room_id: string
          status?: string
          updated_at?: string
        }
        Update: {
          admission_year?: number | null
          branch?: string | null
          course?: string | null
          created_at?: string
          date_of_birth?: string | null
          guardian_name?: string | null
          guardian_phone?: string | null
          hostel_id?: string
          id?: string
          presence?: string | null
          profile_id?: string
          roll_no?: string | null
          room_id?: string
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "students_hostel_id_fkey"
            columns: ["hostel_id"]
            referencedRelation: "hostels"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "students_profile_id_fkey"
            columns: ["profile_id"]
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "students_room_id_hostel_id_fkey"
            columns: ["room_id", "hostel_id"]
            referencedRelation: "rooms"
            referencedColumns: ["id", "hostel_id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      issue_gate_token: { Args: { gate: string }; Returns: Json }
      portal_version: { Args: Record<PropertyKey, never>; Returns: string }
      record_scan: {
        Args: { client_event_id: string; gate_token: string }
        Returns: Json
      }
    }
    Enums: {
      [_ in never]: never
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
    Enums: {},
  },
} as const
