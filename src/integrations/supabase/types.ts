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
    PostgrestVersion: "14.4"
  }
  public: {
    Tables: {
      aceites_termos: {
        Row: {
          aceito_em: string
          id: string
          user_id: string
          versao: string
        }
        ComputedFields: never
        Insert: {
          aceito_em?: string
          id?: string
          user_id?: string
          versao: string
        }
        Update: {
          aceito_em?: string
          id?: string
          user_id?: string
          versao?: string
        }
        Relationships: []
      }
      acoes: {
        Row: {
          chave_origem: string | null
          como: string
          company_id: string
          concluida_em: string | null
          created_at: string
          created_by: string | null
          custo: string
          id: string
          onde: string
          oque: string
          origem: string
          porque: string
          prazo: string | null
          processo_id: string | null
          quando_texto: string
          quem: string
          resultado: string
          status: string
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          chave_origem?: string | null
          como?: string
          company_id: string
          concluida_em?: string | null
          created_at?: string
          created_by?: string | null
          custo?: string
          id?: string
          onde?: string
          oque: string
          origem?: string
          porque?: string
          prazo?: string | null
          processo_id?: string | null
          quando_texto?: string
          quem?: string
          resultado?: string
          status?: string
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          chave_origem?: string | null
          como?: string
          company_id?: string
          concluida_em?: string | null
          created_at?: string
          created_by?: string | null
          custo?: string
          id?: string
          onde?: string
          oque?: string
          origem?: string
          porque?: string
          prazo?: string | null
          processo_id?: string | null
          quando_texto?: string
          quem?: string
          resultado?: string
          status?: string
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "acoes_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "empresas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "acoes_processo_id_fkey"
            columns: ["processo_id"]
            isOneToOne: false
            referencedRelation: "processos"
            referencedColumns: ["id"]
          },
        ]
      }
      ai_configurations: {
        Row: {
          company_id: string
          config_type: string
          content: string
          id: string
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          company_id: string
          config_type: string
          content: string
          id?: string
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          company_id?: string
          config_type?: string
          content?: string
          id?: string
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "ai_configurations_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "empresas"
            referencedColumns: ["id"]
          },
        ]
      }
      ai_usage_limits: {
        Row: {
          active_requests: number
          company_id: string
          consumed_units: number
          estimated_cost_micros: number
          function_name: string
          request_count: number
          updated_at: string
          user_id: string
          window_started_at: string
        }
        ComputedFields: never
        Insert: {
          active_requests?: number
          company_id: string
          consumed_units?: number
          estimated_cost_micros?: number
          function_name: string
          request_count?: number
          updated_at?: string
          user_id: string
          window_started_at?: string
        }
        Update: {
          active_requests?: number
          company_id?: string
          consumed_units?: number
          estimated_cost_micros?: number
          function_name?: string
          request_count?: number
          updated_at?: string
          user_id?: string
          window_started_at?: string
        }
        Relationships: []
      }
      cargos: {
        Row: {
          company_id: string
          created_at: string
          id: string
          nome: string
          setor_id: string | null
        }
        ComputedFields: never
        Insert: {
          company_id: string
          created_at?: string
          id?: string
          nome: string
          setor_id?: string | null
        }
        Update: {
          company_id?: string
          created_at?: string
          id?: string
          nome?: string
          setor_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "cargos_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "empresas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "cargos_setor_id_fkey"
            columns: ["setor_id"]
            isOneToOne: false
            referencedRelation: "setores"
            referencedColumns: ["id"]
          },
        ]
      }
      chamado_mensagens: {
        Row: {
          anexo_url: string | null
          chamado_id: string
          conteudo: string
          created_at: string
          empresa_id: string
          id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          anexo_url?: string | null
          chamado_id: string
          conteudo: string
          created_at?: string
          empresa_id: string
          id?: string
          user_id: string
        }
        Update: {
          anexo_url?: string | null
          chamado_id?: string
          conteudo?: string
          created_at?: string
          empresa_id?: string
          id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "chamado_mensagens_chamado_id_fkey"
            columns: ["chamado_id"]
            isOneToOne: false
            referencedRelation: "chamados"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "chamado_mensagens_empresa_id_fkey"
            columns: ["empresa_id"]
            isOneToOne: false
            referencedRelation: "empresas"
            referencedColumns: ["id"]
          },
        ]
      }
      chamados: {
        Row: {
          anexo_url: string | null
          created_at: string
          descricao: string
          empresa_id: string
          id: string
          status: string
          tipo: string
          titulo: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          anexo_url?: string | null
          created_at?: string
          descricao: string
          empresa_id: string
          id?: string
          status?: string
          tipo?: string
          titulo: string
          updated_at?: string
          user_id: string
        }
        Update: {
          anexo_url?: string | null
          created_at?: string
          descricao?: string
          empresa_id?: string
          id?: string
          status?: string
          tipo?: string
          titulo?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "chamados_empresa_id_fkey"
            columns: ["empresa_id"]
            isOneToOne: false
            referencedRelation: "empresas"
            referencedColumns: ["id"]
          },
        ]
      }
      conta_membros: {
        Row: {
          conta_id: string
          created_at: string
          id: string
          papel: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          conta_id: string
          created_at?: string
          id?: string
          papel?: string
          user_id: string
        }
        Update: {
          conta_id?: string
          created_at?: string
          id?: string
          papel?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "conta_membros_conta_id_fkey"
            columns: ["conta_id"]
            isOneToOne: false
            referencedRelation: "contas"
            referencedColumns: ["id"]
          },
        ]
      }
      contas: {
        Row: {
          created_at: string
          created_by: string | null
          encerrada_em: string | null
          id: string
          limite_empresas: number | null
          limite_usuarios: number | null
          nome: string
          plano: string
          situacao: string
          tipo: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          encerrada_em?: string | null
          id?: string
          limite_empresas?: number | null
          limite_usuarios?: number | null
          nome: string
          plano?: string
          situacao?: string
          tipo?: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          encerrada_em?: string | null
          id?: string
          limite_empresas?: number | null
          limite_usuarios?: number | null
          nome?: string
          plano?: string
          situacao?: string
          tipo?: string
          updated_at?: string
        }
        Relationships: []
      }
      convites: {
        Row: {
          accepted_at: string | null
          accepted_by: string | null
          convidado_por: string | null
          created_at: string
          email: string
          empresa_id: string
          expires_at: string | null
          id: string
          perfil: string
          revoked_at: string | null
          revoked_by: string | null
          revoked_reason: string | null
          status: string
          token: string | null
        }
        ComputedFields: never
        Insert: {
          accepted_at?: string | null
          accepted_by?: string | null
          convidado_por?: string | null
          created_at?: string
          email: string
          empresa_id: string
          expires_at?: string | null
          id?: string
          perfil: string
          revoked_at?: string | null
          revoked_by?: string | null
          revoked_reason?: string | null
          status: string
          token?: string | null
        }
        Update: {
          accepted_at?: string | null
          accepted_by?: string | null
          convidado_por?: string | null
          created_at?: string
          email?: string
          empresa_id?: string
          expires_at?: string | null
          id?: string
          perfil?: string
          revoked_at?: string | null
          revoked_by?: string | null
          revoked_reason?: string | null
          status?: string
          token?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "convites_empresa_id_fkey"
            columns: ["empresa_id"]
            isOneToOne: false
            referencedRelation: "empresas"
            referencedColumns: ["id"]
          },
        ]
      }
      convites_conta: {
        Row: {
          aceito_em: string | null
          aceito_por: string | null
          conta_id: string
          created_at: string
          created_by: string | null
          email: string
          expira_em: string
          id: string
          papel: string
          status: string
          token: string
        }
        ComputedFields: never
        Insert: {
          aceito_em?: string | null
          aceito_por?: string | null
          conta_id: string
          created_at?: string
          created_by?: string | null
          email: string
          expira_em?: string
          id?: string
          papel?: string
          status?: string
          token?: string
        }
        Update: {
          aceito_em?: string | null
          aceito_por?: string | null
          conta_id?: string
          created_at?: string
          created_by?: string | null
          email?: string
          expira_em?: string
          id?: string
          papel?: string
          status?: string
          token?: string
        }
        Relationships: [
          {
            foreignKeyName: "convites_conta_conta_id_fkey"
            columns: ["conta_id"]
            isOneToOne: false
            referencedRelation: "contas"
            referencedColumns: ["id"]
          },
        ]
      }
      document_chunks: {
        Row: {
          chunk_index: number
          chunk_text: string
          company_id: string
          created_at: string
          document_id: string
          embedding: string | null
          id: string
          metadata: NonNullable<Json>
          process_id: string | null
        }
        ComputedFields: never
        Insert: {
          chunk_index: number
          chunk_text: string
          company_id: string
          created_at?: string
          document_id: string
          embedding?: string | null
          id?: string
          metadata?: NonNullable<Json>
          process_id?: string | null
        }
        Update: {
          chunk_index?: number
          chunk_text?: string
          company_id?: string
          created_at?: string
          document_id?: string
          embedding?: string | null
          id?: string
          metadata?: NonNullable<Json>
          process_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "document_chunks_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "empresas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "document_chunks_document_id_fkey"
            columns: ["document_id"]
            isOneToOne: false
            referencedRelation: "generated_documents"
            referencedColumns: ["id"]
          },
        ]
      }
      document_generation_settings: {
        Row: {
          approval_role: string | null
          auto_publish_after_approval: boolean
          company_id: string
          created_at: string
          default_template_id: string | null
          id: string
          require_approval: boolean
          review_period_days: number
          updated_at: string
          versioning_enabled: boolean
        }
        ComputedFields: never
        Insert: {
          approval_role?: string | null
          auto_publish_after_approval?: boolean
          company_id: string
          created_at?: string
          default_template_id?: string | null
          id?: string
          require_approval?: boolean
          review_period_days?: number
          updated_at?: string
          versioning_enabled?: boolean
        }
        Update: {
          approval_role?: string | null
          auto_publish_after_approval?: boolean
          company_id?: string
          created_at?: string
          default_template_id?: string | null
          id?: string
          require_approval?: boolean
          review_period_days?: number
          updated_at?: string
          versioning_enabled?: boolean
        }
        Relationships: [
          {
            foreignKeyName: "document_generation_settings_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: true
            referencedRelation: "empresas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "document_generation_settings_default_template_id_fkey"
            columns: ["default_template_id"]
            isOneToOne: false
            referencedRelation: "document_templates"
            referencedColumns: ["id"]
          },
        ]
      }
      document_template_prompts: {
        Row: {
          company_id: string | null
          created_at: string
          detail_level: string | null
          generation_instructions: string | null
          id: string
          include_action_plan: boolean
          include_checklist: boolean
          include_improvements: boolean
          include_indicators: boolean
          include_risks: boolean
          prompt_type: string
          system_prompt: string | null
          target_audience: string | null
          template_id: string
          tone: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          company_id?: string | null
          created_at?: string
          detail_level?: string | null
          generation_instructions?: string | null
          id?: string
          include_action_plan?: boolean
          include_checklist?: boolean
          include_improvements?: boolean
          include_indicators?: boolean
          include_risks?: boolean
          prompt_type?: string
          system_prompt?: string | null
          target_audience?: string | null
          template_id: string
          tone?: string | null
          updated_at?: string
        }
        Update: {
          company_id?: string | null
          created_at?: string
          detail_level?: string | null
          generation_instructions?: string | null
          id?: string
          include_action_plan?: boolean
          include_checklist?: boolean
          include_improvements?: boolean
          include_indicators?: boolean
          include_risks?: boolean
          prompt_type?: string
          system_prompt?: string | null
          target_audience?: string | null
          template_id?: string
          tone?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "document_template_prompts_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "empresas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "document_template_prompts_template_id_fkey"
            columns: ["template_id"]
            isOneToOne: false
            referencedRelation: "document_templates"
            referencedColumns: ["id"]
          },
        ]
      }
      document_template_sections: {
        Row: {
          allows_attachments: boolean
          company_id: string | null
          created_at: string
          generated_by_ai: boolean
          id: string
          include_in_ai_indexing: boolean
          include_in_final_document: boolean
          is_active: boolean
          is_required: boolean
          section_description: string | null
          section_key: string
          section_title: string
          sort_order: number
          source_type: string
          template_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          allows_attachments?: boolean
          company_id?: string | null
          created_at?: string
          generated_by_ai?: boolean
          id?: string
          include_in_ai_indexing?: boolean
          include_in_final_document?: boolean
          is_active?: boolean
          is_required?: boolean
          section_description?: string | null
          section_key: string
          section_title: string
          sort_order?: number
          source_type?: string
          template_id: string
          updated_at?: string
        }
        Update: {
          allows_attachments?: boolean
          company_id?: string | null
          created_at?: string
          generated_by_ai?: boolean
          id?: string
          include_in_ai_indexing?: boolean
          include_in_final_document?: boolean
          is_active?: boolean
          is_required?: boolean
          section_description?: string | null
          section_key?: string
          section_title?: string
          sort_order?: number
          source_type?: string
          template_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "document_template_sections_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "empresas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "document_template_sections_template_id_fkey"
            columns: ["template_id"]
            isOneToOne: false
            referencedRelation: "document_templates"
            referencedColumns: ["id"]
          },
        ]
      }
      document_template_variables: {
        Row: {
          company_id: string | null
          created_at: string
          data_type: string | null
          example_value: string | null
          id: string
          is_required: boolean
          source_field: string | null
          template_id: string
          updated_at: string
          variable_description: string | null
          variable_key: string
          variable_label: string
        }
        ComputedFields: never
        Insert: {
          company_id?: string | null
          created_at?: string
          data_type?: string | null
          example_value?: string | null
          id?: string
          is_required?: boolean
          source_field?: string | null
          template_id: string
          updated_at?: string
          variable_description?: string | null
          variable_key: string
          variable_label: string
        }
        Update: {
          company_id?: string | null
          created_at?: string
          data_type?: string | null
          example_value?: string | null
          id?: string
          is_required?: boolean
          source_field?: string | null
          template_id?: string
          updated_at?: string
          variable_description?: string | null
          variable_key?: string
          variable_label?: string
        }
        Relationships: [
          {
            foreignKeyName: "document_template_variables_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "empresas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "document_template_variables_template_id_fkey"
            columns: ["template_id"]
            isOneToOne: false
            referencedRelation: "document_templates"
            referencedColumns: ["id"]
          },
        ]
      }
      document_templates: {
        Row: {
          company_id: string | null
          created_at: string
          created_by: string
          description: string | null
          document_type: string
          id: string
          is_active: boolean
          is_default: boolean
          is_system_template: boolean
          name: string
          updated_at: string
          version: string
        }
        ComputedFields: never
        Insert: {
          company_id?: string | null
          created_at?: string
          created_by: string
          description?: string | null
          document_type: string
          id?: string
          is_active?: boolean
          is_default?: boolean
          is_system_template?: boolean
          name: string
          updated_at?: string
          version?: string
        }
        Update: {
          company_id?: string | null
          created_at?: string
          created_by?: string
          description?: string | null
          document_type?: string
          id?: string
          is_active?: boolean
          is_default?: boolean
          is_system_template?: boolean
          name?: string
          updated_at?: string
          version?: string
        }
        Relationships: [
          {
            foreignKeyName: "document_templates_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "empresas"
            referencedColumns: ["id"]
          },
        ]
      }
      empresas: {
        Row: {
          area_atuacao: string | null
          conta_id: string | null
          contexto: string | null
          created_at: string
          id: string
          nome: string
          owner_id: string
          segmento: string | null
          tamanho: string | null
        }
        ComputedFields: never
        Insert: {
          area_atuacao?: string | null
          conta_id?: string | null
          contexto?: string | null
          created_at?: string
          id?: string
          nome: string
          owner_id: string
          segmento?: string | null
          tamanho?: string | null
        }
        Update: {
          area_atuacao?: string | null
          conta_id?: string | null
          contexto?: string | null
          created_at?: string
          id?: string
          nome?: string
          owner_id?: string
          segmento?: string | null
          tamanho?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "empresas_conta_id_fkey"
            columns: ["conta_id"]
            isOneToOne: false
            referencedRelation: "contas"
            referencedColumns: ["id"]
          },
        ]
      }
      generated_document_attachments: {
        Row: {
          company_id: string
          created_at: string
          document_id: string
          file_name: string
          file_size: number | null
          file_type: string | null
          file_url: string
          id: string
          uploaded_by: string
        }
        ComputedFields: never
        Insert: {
          company_id: string
          created_at?: string
          document_id: string
          file_name: string
          file_size?: number | null
          file_type?: string | null
          file_url: string
          id?: string
          uploaded_by: string
        }
        Update: {
          company_id?: string
          created_at?: string
          document_id?: string
          file_name?: string
          file_size?: number | null
          file_type?: string | null
          file_url?: string
          id?: string
          uploaded_by?: string
        }
        Relationships: [
          {
            foreignKeyName: "generated_document_attachments_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "empresas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "generated_document_attachments_document_id_fkey"
            columns: ["document_id"]
            isOneToOne: false
            referencedRelation: "generated_documents"
            referencedColumns: ["id"]
          },
        ]
      }
      generated_document_versions: {
        Row: {
          change_summary: string | null
          company_id: string
          content_markdown: string
          content_text: string | null
          created_at: string
          created_by: string
          document_id: string
          id: string
          version: string
        }
        ComputedFields: never
        Insert: {
          change_summary?: string | null
          company_id: string
          content_markdown: string
          content_text?: string | null
          created_at?: string
          created_by: string
          document_id: string
          id?: string
          version: string
        }
        Update: {
          change_summary?: string | null
          company_id?: string
          content_markdown?: string
          content_text?: string | null
          created_at?: string
          created_by?: string
          document_id?: string
          id?: string
          version?: string
        }
        Relationships: [
          {
            foreignKeyName: "generated_document_versions_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "empresas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "generated_document_versions_document_id_fkey"
            columns: ["document_id"]
            isOneToOne: false
            referencedRelation: "generated_documents"
            referencedColumns: ["id"]
          },
        ]
      }
      generated_documents: {
        Row: {
          ai_model: string | null
          ai_prompt_used: string | null
          approval_history: NonNullable<Json>
          approved_at: string | null
          approved_by: string | null
          approver_name: string | null
          approver_role: string | null
          archived_at: string | null
          area: string | null
          code: string | null
          company_id: string
          content_markdown: string
          content_text: string | null
          created_at: string
          created_by: string
          description_input: string | null
          distribution_history: NonNullable<Json>
          distribution_list: string[]
          document_origin: string
          document_owner: string | null
          document_type: string
          generation_metadata: NonNullable<Json>
          id: string
          linked_map_approved_at: string | null
          linked_map_revision: string | null
          map_version_label: string | null
          procedure_category: string | null
          process_id: string | null
          process_mapping_id: string | null
          process_name: string | null
          published_at: string | null
          review_history: NonNullable<Json>
          revision: string
          revision_number: number
          source_mode: string
          status: string
          template_id: string
          title: string
          updated_at: string
          version: string
        }
        ComputedFields: never
        Insert: {
          ai_model?: string | null
          ai_prompt_used?: string | null
          approval_history?: NonNullable<Json>
          approved_at?: string | null
          approved_by?: string | null
          approver_name?: string | null
          approver_role?: string | null
          archived_at?: string | null
          area?: string | null
          code?: string | null
          company_id: string
          content_markdown: string
          content_text?: string | null
          created_at?: string
          created_by: string
          description_input?: string | null
          distribution_history?: NonNullable<Json>
          distribution_list?: string[]
          document_origin: string
          document_owner?: string | null
          document_type: string
          generation_metadata?: NonNullable<Json>
          id?: string
          linked_map_approved_at?: string | null
          linked_map_revision?: string | null
          map_version_label?: string | null
          procedure_category?: string | null
          process_id?: string | null
          process_mapping_id?: string | null
          process_name?: string | null
          published_at?: string | null
          review_history?: NonNullable<Json>
          revision?: string
          revision_number?: number
          source_mode?: string
          status?: string
          template_id: string
          title: string
          updated_at?: string
          version?: string
        }
        Update: {
          ai_model?: string | null
          ai_prompt_used?: string | null
          approval_history?: NonNullable<Json>
          approved_at?: string | null
          approved_by?: string | null
          approver_name?: string | null
          approver_role?: string | null
          archived_at?: string | null
          area?: string | null
          code?: string | null
          company_id?: string
          content_markdown?: string
          content_text?: string | null
          created_at?: string
          created_by?: string
          description_input?: string | null
          distribution_history?: NonNullable<Json>
          distribution_list?: string[]
          document_origin?: string
          document_owner?: string | null
          document_type?: string
          generation_metadata?: NonNullable<Json>
          id?: string
          linked_map_approved_at?: string | null
          linked_map_revision?: string | null
          map_version_label?: string | null
          procedure_category?: string | null
          process_id?: string | null
          process_mapping_id?: string | null
          process_name?: string | null
          published_at?: string | null
          review_history?: NonNullable<Json>
          revision?: string
          revision_number?: number
          source_mode?: string
          status?: string
          template_id?: string
          title?: string
          updated_at?: string
          version?: string
        }
        Relationships: [
          {
            foreignKeyName: "generated_documents_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "empresas"
            referencedColumns: ["id"]
          },
        ]
      }
      indicador_medicoes: {
        Row: {
          comentario: string
          company_id: string
          created_at: string
          created_by: string | null
          id: string
          indicador_id: string
          periodo: string
          updated_at: string
          updated_by: string | null
          valor: number
        }
        ComputedFields: never
        Insert: {
          comentario?: string
          company_id: string
          created_at?: string
          created_by?: string | null
          id?: string
          indicador_id: string
          periodo: string
          updated_at?: string
          updated_by?: string | null
          valor: number
        }
        Update: {
          comentario?: string
          company_id?: string
          created_at?: string
          created_by?: string | null
          id?: string
          indicador_id?: string
          periodo?: string
          updated_at?: string
          updated_by?: string | null
          valor?: number
        }
        Relationships: [
          {
            foreignKeyName: "indicador_medicoes_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "empresas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "indicador_medicoes_indicador_id_fkey"
            columns: ["indicador_id"]
            isOneToOne: false
            referencedRelation: "indicadores"
            referencedColumns: ["id"]
          },
        ]
      }
      indicadores: {
        Row: {
          ativo: boolean
          chave_origem: string | null
          company_id: string
          created_at: string
          created_by: string | null
          formula: string
          id: string
          meta: number | null
          meta_texto: string
          nome: string
          objetivo: string
          periodicidade: string
          processo_id: string | null
          responsavel: string
          sentido: string
          unidade: string
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          ativo?: boolean
          chave_origem?: string | null
          company_id: string
          created_at?: string
          created_by?: string | null
          formula?: string
          id?: string
          meta?: number | null
          meta_texto?: string
          nome: string
          objetivo?: string
          periodicidade?: string
          processo_id?: string | null
          responsavel?: string
          sentido?: string
          unidade?: string
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          ativo?: boolean
          chave_origem?: string | null
          company_id?: string
          created_at?: string
          created_by?: string | null
          formula?: string
          id?: string
          meta?: number | null
          meta_texto?: string
          nome?: string
          objetivo?: string
          periodicidade?: string
          processo_id?: string | null
          responsavel?: string
          sentido?: string
          unidade?: string
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "indicadores_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "empresas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "indicadores_processo_id_fkey"
            columns: ["processo_id"]
            isOneToOne: false
            referencedRelation: "processos"
            referencedColumns: ["id"]
          },
        ]
      }
      interview_sessions: {
        Row: {
          applied: boolean
          created_at: string
          empresa_id: string | null
          form_snapshot: NonNullable<Json>
          id: string
          messages: NonNullable<Json>
          progress: number
          reason: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          applied?: boolean
          created_at?: string
          empresa_id?: string | null
          form_snapshot?: NonNullable<Json>
          id?: string
          messages: NonNullable<Json>
          progress?: number
          reason: string
          user_id: string
        }
        Update: {
          applied?: boolean
          created_at?: string
          empresa_id?: string | null
          form_snapshot?: NonNullable<Json>
          id?: string
          messages?: NonNullable<Json>
          progress?: number
          reason?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "interview_sessions_empresa_id_fkey"
            columns: ["empresa_id"]
            isOneToOne: false
            referencedRelation: "empresas"
            referencedColumns: ["id"]
          },
        ]
      }
      leituras_documento: {
        Row: {
          company_id: string
          confirmado_em: string | null
          document_id: string
          enviado_em: string
          id: string
          pessoa_id: string
          revisao: string
          token: string
        }
        ComputedFields: never
        Insert: {
          company_id: string
          confirmado_em?: string | null
          document_id: string
          enviado_em?: string
          id?: string
          pessoa_id: string
          revisao: string
          token?: string
        }
        Update: {
          company_id?: string
          confirmado_em?: string | null
          document_id?: string
          enviado_em?: string
          id?: string
          pessoa_id?: string
          revisao?: string
          token?: string
        }
        Relationships: [
          {
            foreignKeyName: "leituras_documento_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "empresas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "leituras_documento_document_id_fkey"
            columns: ["document_id"]
            isOneToOne: false
            referencedRelation: "generated_documents"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "leituras_documento_pessoa_id_fkey"
            columns: ["pessoa_id"]
            isOneToOne: false
            referencedRelation: "pessoas"
            referencedColumns: ["id"]
          },
        ]
      }
      membros: {
        Row: {
          created_at: string
          empresa_id: string
          id: string
          invited_by: string | null
          perfil: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          empresa_id: string
          id?: string
          invited_by?: string | null
          perfil: string
          user_id: string
        }
        Update: {
          created_at?: string
          empresa_id?: string
          id?: string
          invited_by?: string | null
          perfil?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "membros_empresa_id_fkey"
            columns: ["empresa_id"]
            isOneToOne: false
            referencedRelation: "empresas"
            referencedColumns: ["id"]
          },
        ]
      }
      normas_empresa: {
        Row: {
          arquivo_nome: string | null
          ativa: boolean
          company_id: string
          created_at: string
          created_by: string | null
          id: string
          nome: string
          origem: string
          requisitos: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          arquivo_nome?: string | null
          ativa?: boolean
          company_id: string
          created_at?: string
          created_by?: string | null
          id?: string
          nome: string
          origem?: string
          requisitos: string
          updated_at?: string
        }
        Update: {
          arquivo_nome?: string | null
          ativa?: boolean
          company_id?: string
          created_at?: string
          created_by?: string | null
          id?: string
          nome?: string
          origem?: string
          requisitos?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "normas_empresa_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "empresas"
            referencedColumns: ["id"]
          },
        ]
      }
      padroes_documento: {
        Row: {
          company_id: string | null
          conteudo: string
          id: string
          tipo: string
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          company_id?: string | null
          conteudo?: string
          id?: string
          tipo: string
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          company_id?: string | null
          conteudo?: string
          id?: string
          tipo?: string
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "padroes_documento_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "empresas"
            referencedColumns: ["id"]
          },
        ]
      }
      pessoas: {
        Row: {
          ativa: boolean
          cargo_id: string | null
          company_id: string
          created_at: string
          email: string | null
          id: string
          nome: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          ativa?: boolean
          cargo_id?: string | null
          company_id: string
          created_at?: string
          email?: string | null
          id?: string
          nome: string
          user_id?: string | null
        }
        Update: {
          ativa?: boolean
          cargo_id?: string | null
          company_id?: string
          created_at?: string
          email?: string | null
          id?: string
          nome?: string
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "pessoas_cargo_id_fkey"
            columns: ["cargo_id"]
            isOneToOne: false
            referencedRelation: "cargos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pessoas_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "empresas"
            referencedColumns: ["id"]
          },
        ]
      }
      peter_conversas: {
        Row: {
          company_id: string
          created_at: string
          id: string
          titulo: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          company_id: string
          created_at?: string
          id?: string
          titulo?: string
          updated_at?: string
          user_id?: string
        }
        Update: {
          company_id?: string
          created_at?: string
          id?: string
          titulo?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "peter_conversas_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "empresas"
            referencedColumns: ["id"]
          },
        ]
      }
      peter_mensagens: {
        Row: {
          conteudo: string
          conversa_id: string
          created_at: string
          extras: NonNullable<Json>
          id: string
          role: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          conteudo: string
          conversa_id: string
          created_at?: string
          extras?: NonNullable<Json>
          id?: string
          role: string
          user_id?: string
        }
        Update: {
          conteudo?: string
          conversa_id?: string
          created_at?: string
          extras?: NonNullable<Json>
          id?: string
          role?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "peter_mensagens_conversa_id_fkey"
            columns: ["conversa_id"]
            isOneToOne: false
            referencedRelation: "peter_conversas"
            referencedColumns: ["id"]
          },
        ]
      }
      plataforma_admins: {
        Row: {
          created_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          user_id?: string
        }
        Relationships: []
      }
      processos: {
        Row: {
          analista: string
          area: string
          areas_envolvidas: string
          bpmn_as_is: string
          bpmn_to_be: string
          classificacao: string
          cliente_processo: string
          company_id: string
          created_at: string
          created_by: string | null
          criticidade: string
          data_mapeamento: string
          decisoes: string
          diagnostico: Json | null
          entradas: NonNullable<Json>
          entrevista_roteiro: Json | null
          entrevistados: string
          etapas: NonNullable<Json>
          gatilho: string
          id: string
          implementado_em: string | null
          indicadores: NonNullable<Json>
          interview_messages: NonNullable<Json>
          interview_session_id: string | null
          mapa_aprovado_em: string | null
          mapa_revisao: string
          nome: string
          objetivo: string
          obsolete_at: string | null
          oportunidades_melhoria: string
          plano_acao: NonNullable<Json>
          problemas: NonNullable<Json>
          problemas_texto: string
          published_at: string | null
          recursos: string
          responsavel: string
          riscos: NonNullable<Json>
          riscos_texto: string
          saidas: NonNullable<Json>
          status: string
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          analista?: string
          area?: string
          areas_envolvidas?: string
          bpmn_as_is?: string
          bpmn_to_be?: string
          classificacao?: string
          cliente_processo?: string
          company_id: string
          created_at?: string
          created_by?: string | null
          criticidade?: string
          data_mapeamento?: string
          decisoes?: string
          diagnostico?: Json | null
          entradas?: NonNullable<Json>
          entrevista_roteiro?: Json | null
          entrevistados?: string
          etapas?: NonNullable<Json>
          gatilho?: string
          id?: string
          implementado_em?: string | null
          indicadores?: NonNullable<Json>
          interview_messages?: NonNullable<Json>
          interview_session_id?: string | null
          mapa_aprovado_em?: string | null
          mapa_revisao?: string
          nome?: string
          objetivo?: string
          obsolete_at?: string | null
          oportunidades_melhoria?: string
          plano_acao?: NonNullable<Json>
          problemas?: NonNullable<Json>
          problemas_texto?: string
          published_at?: string | null
          recursos?: string
          responsavel?: string
          riscos?: NonNullable<Json>
          riscos_texto?: string
          saidas?: NonNullable<Json>
          status?: string
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          analista?: string
          area?: string
          areas_envolvidas?: string
          bpmn_as_is?: string
          bpmn_to_be?: string
          classificacao?: string
          cliente_processo?: string
          company_id?: string
          created_at?: string
          created_by?: string | null
          criticidade?: string
          data_mapeamento?: string
          decisoes?: string
          diagnostico?: Json | null
          entradas?: NonNullable<Json>
          entrevista_roteiro?: Json | null
          entrevistados?: string
          etapas?: NonNullable<Json>
          gatilho?: string
          id?: string
          implementado_em?: string | null
          indicadores?: NonNullable<Json>
          interview_messages?: NonNullable<Json>
          interview_session_id?: string | null
          mapa_aprovado_em?: string | null
          mapa_revisao?: string
          nome?: string
          objetivo?: string
          obsolete_at?: string | null
          oportunidades_melhoria?: string
          plano_acao?: NonNullable<Json>
          problemas?: NonNullable<Json>
          problemas_texto?: string
          published_at?: string | null
          recursos?: string
          responsavel?: string
          riscos?: NonNullable<Json>
          riscos_texto?: string
          saidas?: NonNullable<Json>
          status?: string
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "processos_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "empresas"
            referencedColumns: ["id"]
          },
        ]
      }
      registros_exclusao: {
        Row: {
          alvo_id: string
          alvo_nome: string | null
          conta_id: string | null
          excluido_em: string
          excluido_por: string | null
          id: string
          motivo: string
          tipo: string
        }
        ComputedFields: never
        Insert: {
          alvo_id: string
          alvo_nome?: string | null
          conta_id?: string | null
          excluido_em?: string
          excluido_por?: string | null
          id?: string
          motivo: string
          tipo: string
        }
        Update: {
          alvo_id?: string
          alvo_nome?: string | null
          conta_id?: string | null
          excluido_em?: string
          excluido_por?: string | null
          id?: string
          motivo?: string
          tipo?: string
        }
        Relationships: []
      }
      setores: {
        Row: {
          company_id: string
          created_at: string
          id: string
          nome: string
        }
        ComputedFields: never
        Insert: {
          company_id: string
          created_at?: string
          id?: string
          nome: string
        }
        Update: {
          company_id?: string
          created_at?: string
          id?: string
          nome?: string
        }
        Relationships: [
          {
            foreignKeyName: "setores_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "empresas"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      aceitar_convite_conta: { Args: { _token: string }; Returns: string }
      acquire_ai_request: {
        Args: {
          _company_id: string
          _concurrency_limit?: number
          _function_name: string
          _request_limit?: number
          _window_seconds?: number
        }
        Returns: {
          allowed: boolean
          denial_reason: string
          retry_after: number
        }[]
      }
      aplicar_prazos_de_guarda: {
        Args: Record<PropertyKey, never>
        Returns: {
          item: string
          quantidade: number
        }[]
      }
      chave_nome_processo: { Args: { _nome: string }; Returns: string }
      complete_ai_request: {
        Args: {
          _company_id: string
          _consumed_units?: number
          _estimated_cost_micros?: number
          _function_name: string
        }
        Returns: undefined
      }
      confirmar_leitura: { Args: { _token: string }; Returns: string }
      contas_da_plataforma: {
        Args: Record<PropertyKey, never>
        Returns: {
          administradores: string
          created_at: string
          empresas: number
          id: string
          limite_empresas: number
          limite_usuarios: number
          nome: string
          plano: string
          situacao: string
          tipo: string
        }[]
      }
      convite_conta_info: {
        Args: { _token: string }
        Returns: {
          conta_nome: string
          conta_tipo: string
          email: string
          expirado: boolean
          papel: string
          status: string
        }[]
      }
      documento_para_leitura: {
        Args: { _token: string }
        Returns: {
          aprovado_em: string
          aprovado_por: string
          codigo: string
          confirmado_em: string
          conteudo: string
          elaborado_por: string
          pessoa_nome: string
          revisao: string
          titulo: string
        }[]
      }
      empresas_do_usuario: {
        Args: Record<PropertyKey, never>
        Returns: {
          area_atuacao: string
          conta_id: string
          conta_nome: string
          contexto: string
          created_at: string
          id: string
          nome: string
          perfil: string
          segmento: string
          tamanho: string
        }[]
      }
      excluir_empresa: {
        Args: { _confirmacao: string; _empresa_id: string }
        Returns: undefined
      }
      exportar_dados_empresa: { Args: { _empresa_id: string }; Returns: Json }
      get_user_empresa_ids: { Args: { _user_id: string }; Returns: string[] }
      is_super_admin: { Args: Record<PropertyKey, never>; Returns: boolean }
      is_super_admin_or_manage: {
        Args: { p_company_id: string }
        Returns: boolean
      }
      membros_da_conta: {
        Args: { _conta_id: string }
        Returns: {
          created_at: string
          email: string
          id: string
          nome: string
          papel: string
          user_id: string
        }[]
      }
      minhas_contas: {
        Args: Record<PropertyKey, never>
        Returns: {
          empresas: number
          id: string
          limite_empresas: number
          nome: string
          papel: string
          plano: string
          situacao: string
          tipo: string
        }[]
      }
      perfil_convite_permitido: {
        Args: Record<PropertyKey, never>
        Returns: boolean
      }
      user_can_manage_company: {
        Args: { _empresa_id: string }
        Returns: boolean
      }
      user_can_manage_documentation: {
        Args: { _empresa_id: string }
        Returns: boolean
      }
      user_contas_admin: { Args: Record<PropertyKey, never>; Returns: string[] }
      user_eh_admin_da_conta: { Args: { _conta_id: string }; Returns: boolean }
      user_empresa_ids: { Args: Record<PropertyKey, never>; Returns: string[] }
      user_gerencia_como_consultor: {
        Args: { _empresa_id: string }
        Returns: boolean
      }
      user_pode_excluir_empresa: {
        Args: { _empresa_id: string }
        Returns: boolean
      }
      usuario_gerencia_como_consultor: {
        Args: { _empresa_id: string; _user_id: string }
        Returns: boolean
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
