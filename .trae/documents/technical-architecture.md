# 情侣互动小店 - 技术架构文档

## 1. 架构设计

本项目支持 **本地单机模式** 与 **云端暗号房间模式** 两种：
- 未配置同步时，所有数据通过 localStorage 持久化，一切如常。
- 配置 Supabase + 小店暗号后，数据会行级双向同步到云端。双方输入同一暗号即可共用同一家店。

```mermaid
flowchart TB
    Browser["前端 React 应用"] --> Router["路由层 React Router"]
    Router --> Pages["页面层 Pages"]
    Pages --> Components["组件层 Components"]
    Components --> Store["Zustand Store"]
    Store -->|读取/写入| Local["localStorage 持久化"]
    Store -->|有暗号时双向| SyncEngine["同步引擎 SyncEngine"]
    SyncEngine -->|last-write-wins 合并| Store
    SyncEngine -->|REST / Realtime| Supabase["Supabase
Postgres + 匿名客户端"]
```

## 2. 技术选型

- **前端框架**：React 18 + TypeScript + Vite
- **样式方案**：Tailwind CSS 3 + 自定义 CSS 变量
- **路由**：react-router-dom v6
- **状态管理**：Zustand
- **图标库**：lucide-react
- **字体**：Google Fonts - "ZCOOL KuaiLe" / "Ma Shan Zheng" / "Noto Sans SC"
- **同步服务（可选）**：Supabase 免费层（Postgres + anon key，纯前端直连）
- **本地存储**：localStorage（离线可用；同步模式下作为镜像层）
- **合并策略**：行级 Last-Write-Wins（LWW），每行愿望含 `updated_at` + `deleted` 软删标志

## 3. 路由定义

| 路由 | 用途 |
|------|------|
| `/` | 小店首页：欢迎横幅 + 品类入口 + 今日推荐 + 最近动态 |
| `/menu` | 点菜许愿池 |
| `/gifts` | 想要的礼物 |
| `/travel` | 想去的地方 |
| `/wishes` | 定制愿望（自由） |

## 4. 数据模型

### 4.1 类型定义

```typescript
// ---------- 本地完整快照（localStorage 结构） ----------
interface ShopSnapshot {
  profile: CoupleProfile
  wishes: WishItem[]
  roomCode?: string          // 小店暗号；有则下次自动进入该房间
  syncedAt?: number          // 最近一次成功同步时间
  createdAt: number
}

interface CoupleProfile {
  me: { nickname: string; avatar: string }
  partner: { nickname: string; avatar: string }
  storeName: string
  updated_at: number         // 行级修改时间
}

interface WishItem {
  id: string
  category: 'menu' | 'gift' | 'travel' | 'custom'
  title: string
  description?: string
  emoji: string
  mood: 'happy' | 'excited' | 'cozy' | 'dreamy'
  price?: string
  tags?: string[]
  createdBy: 'me' | 'partner'
  highlighted: boolean
  fulfilled: boolean
  createdAt: number
  fulfilledAt?: number
  deleted: boolean           // 软删，用于 LWW 合并
  updated_at: number         // 行级最后修改时间，合并依据
}

// ---------- Supabase 服务端表（行） ----------
// shop_profiles(room_code PK, profile_jsonb, updated_at, created_at)
// shop_wishes(room_code, wish_id PK, wish_jsonb, updated_at, created_at)
```

### 4.2 ER 图（Supabase 表）

```mermaid
erDiagram
    SHOP_ROOMS {
        string room_code PK
        datetime created_at
    }
    SHOP_PROFILES {
        string room_code PK FK
        jsonb profile_json
        datetime updated_at
        datetime created_at
    }
    SHOP_WISHES {
        string wish_id PK
        string room_code FK
        jsonb wish_json
        datetime updated_at
        datetime created_at
    }
    SHOP_ROOMS ||--|| SHOP_PROFILES : has
    SHOP_ROOMS ||--o{ SHOP_WISHES : contains
```

### 4.3 合并策略

```
对每条 wish：
  本地 vs 远端：updated_at 大者胜
  如远端 deleted=true 且更新：本地也标记为删除并过滤
  否则保留获胜方整行
profile：同样按 updated_at 大者胜
```

## 5. 状态管理（Zustand Store）

```typescript
interface ShopStore extends ShopSnapshot {
  syncStatus: 'idle' | 'connecting' | 'syncing' | 'error' | 'offline'
  syncError?: string

  addWish(input) -> void
  toggleHighlight(id) -> void
  toggleFulfilled(id) -> void
  removeWish(id) -> void
  updateProfile(patch) -> void

  // 同步控制
  configureCloud(url: string, anonKey: string) -> Promise<void>
  joinRoom(roomCode: string) -> Promise<void>
  createRoom() -> Promise<string>
  leaveRoom() -> void
  reset() -> void
}
```

## 6. 项目结构

```
shop/
├── supabase/
│   └── schema.sql           # Supabase 建表脚本
├── src/
│   ├── components/
│   │   ├── Layout.tsx
│   │   ├── NavRail.tsx
│   │   ├── FloatingHearts.tsx
│   │   ├── WishCard.tsx
│   │   ├── WishForm.tsx
│   │   ├── CategoryPage.tsx
│   │   ├── PageHeader.tsx
│   │   ├── MoodPicker.tsx
│   │   ├── EmojiPicker.tsx
│   │   ├── EmptyState.tsx
│   │   └── SyncPanel.tsx    # 新增：同步小铺面板
│   ├── pages/
│   │   ├── Home.tsx
│   │   ├── MenuPage.tsx
│   │   ├── GiftsPage.tsx
│   │   ├── TravelPage.tsx
│   │   └── WishesPage.tsx
│   ├── store/
│   │   └── useShopStore.ts  # 改造：接入同步引擎
│   ├── sync/
│   │   ├── types.ts
│   │   ├── supabaseClient.ts
│   │   └── SyncEngine.ts    # 新增：双向同步 + LWW 合并
│   ├── types/
│   │   └── index.ts         # 扩展：roomCode / deleted / updated_at
│   ├── utils/
│   │   ├── storage.ts
│   │   ├── id.ts
│   │   ├── format.ts
│   │   └── constants.ts
│   ├── lib/utils.ts
│   ├── App.tsx
│   ├── main.tsx
│   └── index.css
└── (vite / tailwind / ts 配置)
```

## 7. 设计令牌

```css
:root {
  --color-cream: #FFF8F3;
  --color-sakura: #FFB6C1;
  --color-lavender: #C9A7E0;
  --color-matcha: #A8D5BA;
  --color-coral: #FF6B6B;
  --color-ink: #4A3B47;
  --color-paper: #FFFCF7;
}
```
