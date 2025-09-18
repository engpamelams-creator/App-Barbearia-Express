# 🚀 Barbearia Express - Aplicativo Móvel Completo

Aplicativo móvel profissional para agendamento em barbearias, desenvolvido com React Native/Expo, backend Supabase, e integração WhatsApp.

## ✨ Funcionalidades Principais

- 📱 **Interface Mobile Moderna**: Design profissional com paleta dourada/preta
- 📅 **Sistema de Agendamento**: Seleção de serviço, barbeiro, data e horário
- 👨‍🦲 **Perfis de Barbeiros**: Especialidades, avaliações e disponibilidade
- 💬 **Integração WhatsApp**: Confirmações automáticas (Cloud API + fallback wa.me)
- 🔔 **Notificações Push**: Lembretes automáticos via Firebase/Expo
- 🎛️ **Painel Admin**: Gerenciamento de agendamentos em tempo real
- 💾 **Backend Robusto**: Supabase com RLS e verificação de conflitos
- 🔐 **Segurança**: Row Level Security e validação de dados

## 🛠️ Stack Tecnológica

- **Frontend**: React Native 0.79 + Expo 53
- **Navegação**: Expo Router com Tabs
- **Backend**: Supabase (PostgreSQL + Edge Functions)
- **Notificações**: Expo Notifications + WhatsApp Cloud API
- **Estilização**: StyleSheet nativo com tema personalizado
- **Ícones**: Lucide React Native

## 🚀 Instalação e Setup

### 1. Pré-requisitos

```bash
# Node.js 18+ e npm
node --version
npm --version

# Expo CLI
npm install -g @expo/cli

# Android Studio (para desenvolvimento Android)
# Download em: https://developer.android.com/studio
```

### 2. Clonagem e Instalação

```bash
# Clonar o repositório
git clone <repository-url>
cd barbearia-express

# Instalar dependências
npm install

# Configurar variáveis de ambiente
cp .env.example .env
# Editar .env com suas credenciais
```

### 3. Configuração do Supabase

1. **Criar projeto Supabase**:
   - Acesse [supabase.com](https://supabase.com)
   - Crie novo projeto
   - Copie URL e chaves para `.env`

2. **Executar migrações**:
   ```sql
   -- Copie e execute o conteúdo de supabase/migrations/create_barbershop_schema.sql
   -- no SQL Editor do Supabase Dashboard
   ```

3. **Configurar RLS**:
   - As políticas de segurança são criadas automaticamente na migração
   - Verifique se RLS está habilitado em todas as tabelas

### 4. Configuração do WhatsApp

#### Opção A: WhatsApp Cloud API (Meta Business) - RECOMENDADO

1. **Criar conta Meta Business**:
   - Acesse [business.facebook.com](https://business.facebook.com)
   - Crie conta comercial

2. **Configurar WhatsApp Business API**:
   - Acesse [developers.facebook.com](https://developers.facebook.com)
   - Crie novo app → Business
   - Adicione produto "WhatsApp"
   - Configure webhook (opcional)

3. **Obter credenciais**:
   ```env
   EXPO_PUBLIC_WHATSAPP_TOKEN=seu_token_permanente
   EXPO_PUBLIC_WHATSAPP_PHONE_NUMBER_ID=seu_phone_number_id
   ```

4. **Criar templates de mensagem**:
   ```
   Nome: booking_confirmation
   Categoria: UTILITY
   Texto: Olá {{1}}! Seu agendamento foi confirmado para {{2}} às {{3}}.
   ```

#### Opção B: Twilio WhatsApp (Alternativo)

1. **Criar conta Twilio**:
   - Acesse [twilio.com](https://twilio.com)
   - Ative WhatsApp Sandbox para testes

2. **Configurar credenciais**:
   ```env
   EXPO_PUBLIC_TWILIO_ACCOUNT_SID=seu_account_sid
   EXPO_PUBLIC_TWILIO_AUTH_TOKEN=seu_auth_token
   EXPO_PUBLIC_TWILIO_WHATSAPP_NUMBER=whatsapp:+14155238886
   ```

#### Opção C: Fallback wa.me (Sempre funciona)

- Não requer configuração adicional
- Abre WhatsApp do usuário com mensagem pré-preenchida
- Backup automático quando APIs falham

### 5. Executar em Desenvolvimento

```bash
# Iniciar Expo Dev Server
npm run dev

# Ou com QR code mais claro
npx expo start --clear

# Abrir no simulador iOS (macOS)
npx expo start --ios

# Abrir no emulador Android
npx expo start --android
```

## 📱 Ejetando para Android Studio

### Método 1: Prebuild (Recomendado)

```bash
# Gerar arquivos nativos
npx expo prebuild --platform android

# Abrir no Android Studio
cd android
./gradlew assembleDebug

# Ou abrir pasta android/ no Android Studio
```

### Método 2: Build com EAS

```bash
# Instalar EAS CLI
npm install -g eas-cli

# Fazer login
eas login

# Configurar build
eas build:configure

# Gerar APK local
eas build --platform android --local
```

### 3. Abrir no Android Studio

1. **Abrir Android Studio**
2. **Open an Existing Project**
3. **Selecionar pasta `android/`**
4. **Aguardar sincronização do Gradle**
5. **Run 'app'** ou `Shift+F10`

### 4. Comandos de Build Manual

```bash
cd android

# Debug APK
./gradlew assembleDebug

# Release APK (necessário keystore)
./gradlew assembleRelease

# Instalar no dispositivo
adb install app/build/outputs/apk/debug/app-debug.apk
```

## 🗂️ Estrutura do Projeto

```
barbearia-express/
├── app/
│   ├── (tabs)/
│   │   ├── index.tsx          # Tela inicial
│   │   ├── booking.tsx        # Sistema de agendamento
│   │   ├── barbers.tsx        # Perfis dos barbeiros
│   │   └── admin.tsx          # Painel administrativo
│   ├── api/
│   │   ├── bookings+api.ts    # API de agendamentos
│   │   └── whatsapp+api.ts    # API do WhatsApp
│   └── _layout.tsx            # Layout raiz
├── components/
│   ├── WhatsAppService.ts     # Serviço do WhatsApp
│   └── NotificationService.ts # Serviço de notificações
├── lib/
│   └── supabase.ts           # Cliente e tipos do Supabase
├── supabase/
│   └── migrations/           # Migrações do banco
└── README.md
```

## 🔧 APIs e Endpoints

### Agendamentos

```bash
# Criar agendamento
POST /api/bookings
{
  "serviceId": "uuid",
  "barberId": "uuid",
  "date": "2024-01-15",
  "time": "10:00",
  "customer": {
    "name": "João Silva",
    "phone": "11999999999",
    "email": "joao@email.com"
  }
}

# Listar agendamentos
GET /api/bookings?date=2024-01-15&status=pending

# Resposta
{
  "success": true,
  "booking": { ... },
  "message": "Agendamento criado com sucesso"
}
```

### WhatsApp

```bash
# Enviar mensagem
POST /api/whatsapp
{
  "to": "11999999999",
  "message": "Sua mensagem aqui",
  "type": "text"
}

# Template (Cloud API)
POST /api/whatsapp
{
  "to": "11999999999",
  "type": "template",
  "templateName": "booking_confirmation",
  "templateParams": ["João", "15/01/2024", "10:00"]
}
```

## 📲 Testando Integrações

### 1. Testando WhatsApp Cloud API

```bash
curl -X POST \
  https://graph.facebook.com/v18.0/YOUR_PHONE_NUMBER_ID/messages \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "messaging_product": "whatsapp",
    "to": "5511999999999",
    "type": "text",
    "text": {
      "body": "Teste da Barbearia Express!"
    }
  }'
```

### 2. Testando Twilio

```bash
curl -X POST https://api.twilio.com/2010-04-01/Accounts/YOUR_ACCOUNT_SID/Messages.json \
  --data-urlencode "From=whatsapp:+14155238886" \
  --data-urlencode "To=whatsapp:+5511999999999" \
  --data-urlencode "Body=Teste Twilio WhatsApp" \
  -u YOUR_ACCOUNT_SID:YOUR_AUTH_TOKEN
```

### 3. Collection Postman

Importe o arquivo `Barbearia_Express.postman_collection.json` (se criado) com:

- ✅ POST Create Booking
- ✅ GET List Bookings  
- ✅ POST Send WhatsApp
- ✅ GET Available Slots

## 🔐 Segurança e Boas Práticas

### 1. Variáveis de Ambiente

```bash
# NUNCA commite arquivos .env reais
git add .env.example  # ✅ Sim
git add .env          # ❌ Não!

# Usar dotenv para carregamento seguro
```

### 2. Rate Limiting (Produção)

```javascript
// Implementar em Edge Functions
const rateLimiters = new Map();

function checkRateLimit(ip, maxRequests = 10, windowMs = 60000) {
  const now = Date.now();
  const windowStart = now - windowMs;
  
  if (!rateLimiters.has(ip)) {
    rateLimiters.set(ip, []);
  }
  
  const requests = rateLimiters.get(ip)
    .filter(time => time > windowStart);
  
  if (requests.length >= maxRequests) {
    return false;
  }
  
  requests.push(now);
  rateLimiters.set(ip, requests);
  return true;
}
```

### 3. Validação de Input

```typescript
import { z } from 'zod';

const BookingSchema = z.object({
  serviceId: z.string().uuid(),
  barberId: z.string().uuid(),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  time: z.string().regex(/^\d{2}:\d{2}$/),
  customer: z.object({
    name: z.string().min(2).max(100),
    phone: z.string().regex(/^\d{10,11}$/),
    email: z.string().email().optional(),
  }),
});
```

## 📊 Monitoramento e Analytics

### 1. Logs de Erro

```typescript
// Implementar Sentry ou similar
import * as Sentry from '@sentry/react-native';

Sentry.init({
  dsn: 'YOUR_DSN_HERE',
});

// Capturar erros
try {
  // código
} catch (error) {
  Sentry.captureException(error);
}
```

### 2. Métricas de Negócio

- **Agendamentos/dia**: Monitorar picos de demanda
- **Taxa de conversão**: Visitantes → Agendamentos
- **Barbeiros mais populares**: Otimizar alocação
- **Horários de pico**: Ajustar disponibilidade

## 🚀 Deploy em Produção

### 1. Build para Stores

```bash
# Configurar app.json para produção
{
  "expo": {
    "name": "Barbearia Express",
    "slug": "barbearia-express",
    "version": "1.0.0",
    "orientation": "portrait",
    "icon": "./assets/icon.png",
    "splash": {
      "image": "./assets/splash.png",
      "resizeMode": "contain",
      "backgroundColor": "#1A1A1A"
    }
  }
}

# Build com EAS
eas build --platform all --auto-submit
```

### 2. Configurar Domínio (Web)

```bash
# Build web
npx expo export --platform web

# Deploy Netlify/Vercel
npm run build:web
```

### 3. Configurar Push Notifications (FCM)

1. **Criar projeto Firebase**
2. **Baixar google-services.json**
3. **Configurar em app.json**:

```json
{
  "expo": {
    "android": {
      "googleServicesFile": "./google-services.json"
    },
    "plugins": [
      "@react-native-firebase/app",
      "@react-native-firebase/messaging"
    ]
  }
}
```

## 🆘 Troubleshooting

### Problema: Expo não inicializa
```bash
# Limpar cache
npx expo start --clear
rm -rf node_modules
npm install
```

### Problema: Android build falha
```bash
cd android
./gradlew clean
./gradlew assembleDebug --stacktrace
```

### Problema: WhatsApp não funciona
1. Verificar credenciais no `.env`
2. Testar endpoints com curl
3. Verificar templates aprovados (Cloud API)
4. Usar fallback wa.me

### Problema: Supabase RLS
```sql
-- Verificar políticas
SELECT schemaname, tablename, policyname, permissive, roles, cmd, qual 
FROM pg_policies 
WHERE schemaname = 'public';

-- Testar query com usuário específico
SET ROLE authenticated;
SELECT * FROM bookings;
```

## 📞 Suporte

- **Issues**: Abra uma issue no GitHub
- **Email**: seu-email@dominio.com
- **WhatsApp**: +55 11 99999-9999

---

## 📄 Licença

Este projeto está licenciado sob a MIT License - veja o arquivo [LICENSE](LICENSE) para detalhes.

---

**🚀 Desenvolvido com ❤️ para modernizar o setor de barbearias brasileiras!**

---

### 🎯 Próximos Passos

1. **Configurar ambiente de desenvolvimento**
2. **Configurar Supabase e executar migrações**
3. **Configurar WhatsApp (Cloud API ou Twilio)**
4. **Testar fluxo completo de agendamento**
5. **Ejetar para Android Studio para personalização**
6. **Deploy em produção**

**💡 Dica**: Comece com o fallback wa.me funcionando, depois implemente as APIs de WhatsApp gradualmente.