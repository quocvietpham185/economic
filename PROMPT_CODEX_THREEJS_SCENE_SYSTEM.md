# PROMPT CODEX — THREE.JS DYNAMIC SCENE SYSTEM
# Dán toàn bộ nội dung này vào Codex / Claude Code / Cursor

---

## CONTEXT (ĐỌC TRƯỚC KHI LÀM)

Đây là module Three.js cho nền tảng game giáo dục "Viet Market Arena".
Nhiệm vụ: Xây dựng một hệ thống **sinh cảnh quan và nhân vật tự động**
dựa trên World State (trạng thái kinh tế game).

Khi World State thay đổi (VNIndex giảm, lạm phát tăng, startup phá sản...),
scene Three.js phải **tự động cập nhật** — không cần code thủ công từng trường hợp.

---

## LỆNH THỰC HIỆN

Hãy tạo một hệ thống Three.js hoàn chỉnh với cấu trúc file sau.
Đọc kỹ từng phần, code đúng spec, KHÔNG bỏ sót file nào.

---

## FILE 1: `src/three/WorldStateStore.js`

**Mô tả:** Zustand store — nguồn sự thật duy nhất cho toàn bộ scene.

```javascript
// Tạo file này với nội dung CHÍNH XÁC như sau:

import { create } from 'zustand'
import { subscribeWithSelector } from 'zustand/middleware'

export const useWorldState = create(
  subscribeWithSelector((set, get) => ({

    // ═══════════════════════════════
    // KINH TẾ VĨ MÔ (cập nhật từ API)
    // ═══════════════════════════════
    macro: {
      vnindex: 1248,
      vnindex_trend: 'sideways',   // 'up' | 'down' | 'sideways' | 'crash'
      usdvnd: 25310,
      inflation: 3.2,
      marketSentiment: 0.5,        // 0.0 (panic) → 1.0 (euphoria)
      economicHealth: 0.6,         // 0.0 (recession) → 1.0 (boom)
      timeOfDay: 'morning',        // 'morning'|'afternoon'|'evening'|'night'
      weather: 'clear',            // 'clear'|'cloudy'|'rain'|'storm'
      season: 'dry',               // 'dry'|'rainy'
    },

    // ══════════════════════════
    // GAME CONTEXT
    // ══════════════════════════
    activeGame: 'phienCho',   // 'phienCho'|'sanHOSE'|'ceoStartup'|'quocHoi'|'arena'
    gamePhase: 'playing',     // 'intro'|'playing'|'crisis'|'victory'|'defeat'

    // ══════════════════════════
    // NHÂN VẬT ACTIVE
    // ══════════════════════════
    characters: {
      mentor: {
        visible: true,
        state: 'idle',   // 'idle'|'talking'|'excited'|'worried'|'celebrating'
        position: 'right',
        outfit: 'professor',
      },
      marketBot: {
        visible: false,
        state: 'idle',
        type: 'broker',  // 'broker'|'trader'|'analyst'
      },
      npcs: [],          // [{id, type, position, state, mood}]
    },

    // ══════════════════════════
    // SỰ KIỆN ACTIVE
    // ══════════════════════════
    activeEvents: [],    // ['market_crash', 'flood', 'holiday', 'ipo']

    // ══════════════════════════
    // ACTIONS
    // ══════════════════════════
    updateMacro: (data) => set(state => ({
      macro: { ...state.macro, ...data }
    })),
    setActiveGame: (game) => set({ activeGame: game }),
    setGamePhase: (phase) => set({ gamePhase: phase }),
    triggerEvent: (eventId) => set(state => ({
      activeEvents: [...state.activeEvents, eventId]
    })),
    clearEvent: (eventId) => set(state => ({
      activeEvents: state.activeEvents.filter(e => e !== eventId)
    })),
    updateCharacter: (name, data) => set(state => ({
      characters: {
        ...state.characters,
        [name]: { ...state.characters[name], ...data }
      }
    })),
    spawnNPC: (npc) => set(state => ({
      characters: {
        ...state.characters,
        npcs: [...state.characters.npcs, npc]
      }
    })),
    clearNPCs: () => set(state => ({
      characters: { ...state.characters, npcs: [] }
    })),
  }))
)
```

---

## FILE 2: `src/three/SceneConfig.js`

**Mô tả:** Map từ `activeGame` → config scene (màu sắc, ánh sáng, camera, fog).
Scene Orchestrator đọc file này để biết cần render gì.

```javascript
// Tạo file này. Mỗi scene config là một object thuần túy.

export const SCENE_CONFIGS = {

  phienCho: {
    name: 'Phiên Chợ Hà Nội',
    skyColor: 0xFFD4A3,           // Bầu trời sáng ấm
    fogColor: 0xFFE8C8,
    fogNear: 20, fogFar: 60,
    ambientColor: 0xFFF5E0, ambientIntensity: 0.7,
    sunColor: 0xFFD700, sunIntensity: 1.2,
    sunPosition: [10, 20, 10],
    groundColor: 0xC4A882,        // Đất nâu
    groundTexture: 'cobblestone', // tên texture trong AssetRegistry
    cameraPos: [0, 8, 14],
    cameraTarget: [0, 0, 0],
    cameraFov: 60,
    environment: 'market',        // loại môi trường
    bgMusic: 'market_ambient',
    weatherParticles: null,
  },

  sanHOSE: {
    name: 'Sàn Chứng Khoán HOSE',
    skyColor: 0x1A1A2E,
    fogColor: 0x0D0D1A,
    fogNear: 30, fogFar: 80,
    ambientColor: 0x3333FF, ambientIntensity: 0.3,
    sunColor: 0x00FFFF, sunIntensity: 0.8,
    sunPosition: [0, 30, 0],
    groundColor: 0x1A1A2E,
    groundTexture: 'marble_floor',
    cameraPos: [0, 12, 18],
    cameraTarget: [0, 2, 0],
    cameraFov: 65,
    environment: 'trading_floor',
    bgMusic: 'trading_floor_ambient',
    weatherParticles: null,
  },

  ceoStartup: {
    name: 'Văn Phòng CEO',
    skyColor: 0x87CEEB,
    fogColor: 0xE0F0FF,
    fogNear: 25, fogFar: 70,
    ambientColor: 0xFFFFFF, ambientIntensity: 0.8,
    sunColor: 0xFFFACD, sunIntensity: 1.0,
    sunPosition: [15, 25, 5],
    groundColor: 0x8B8B8B,
    groundTexture: 'office_floor',
    cameraPos: [0, 10, 16],
    cameraTarget: [0, 1, 0],
    cameraFov: 55,
    environment: 'office',
    bgMusic: 'office_ambient',
    weatherParticles: null,
  },

  quocHoi: {
    name: 'Quốc Hội Giả Lập',
    skyColor: 0x2C3E50,
    fogColor: 0x1A2530,
    fogNear: 20, fogFar: 50,
    ambientColor: 0xFFD700, ambientIntensity: 0.4,
    sunColor: 0xFFCC44, sunIntensity: 0.6,
    sunPosition: [0, 40, -10],
    groundColor: 0x2C2C2C,
    groundTexture: 'wood_panel',
    cameraPos: [0, 15, 20],
    cameraTarget: [0, 3, 0],
    cameraFov: 50,
    environment: 'parliament',
    bgMusic: 'hall_ambient',
    weatherParticles: null,
  },

  arena: {
    name: 'Viet Market Arena',
    skyColor: 0x0A0A1A,
    fogColor: 0x050510,
    fogNear: 40, fogFar: 120,
    ambientColor: 0xFF0022, ambientIntensity: 0.2,
    sunColor: 0xFF4444, sunIntensity: 0.5,
    sunPosition: [20, 50, 20],
    groundColor: 0x111122,
    groundTexture: 'neon_grid',
    cameraPos: [0, 20, 30],
    cameraTarget: [0, 0, 0],
    cameraFov: 70,
    environment: 'arena',
    bgMusic: 'arena_epic',
    weatherParticles: 'neon_particles',
  },
}

// Dynamic overrides dựa trên World State
// SceneOrchestrator gọi hàm này để lấy config cuối cùng
export function resolveSceneConfig(baseConfig, worldState) {
  const { macro, gamePhase, activeEvents } = worldState
  const config = { ...baseConfig }

  // Điều chỉnh theo sentiment thị trường
  if (macro.marketSentiment < 0.2) {
    // Thị trường panic — scene tối hơn, màu đỏ
    config.skyColor = darkenColor(baseConfig.skyColor, 0.5)
    config.ambientColor = 0xFF2200
    config.ambientIntensity = 0.15
    config.fogNear = baseConfig.fogNear * 0.6
  } else if (macro.marketSentiment > 0.8) {
    // Euphoria — sáng hơn, vàng
    config.ambientColor = 0xFFDD44
    config.ambientIntensity = 1.0
    config.sunIntensity = baseConfig.sunIntensity * 1.3
  }

  // Điều chỉnh theo thời gian trong ngày
  const timeOverrides = {
    morning:   { skyColor: 0xFFD4A3, ambientIntensity: 0.7 },
    afternoon: { skyColor: 0x87CEEB, ambientIntensity: 1.0 },
    evening:   { skyColor: 0xFF8C42, ambientIntensity: 0.5 },
    night:     { skyColor: 0x0D1B2A, ambientIntensity: 0.2 },
  }
  if (timeOverrides[macro.timeOfDay]) {
    Object.assign(config, timeOverrides[macro.timeOfDay])
  }

  // Override theo game phase
  if (gamePhase === 'crisis') {
    config.fogNear = Math.max(5, baseConfig.fogNear * 0.4)
    config.weatherParticles = 'dark_rain'
  } else if (gamePhase === 'victory') {
    config.weatherParticles = 'confetti'
  }

  // Override theo active events
  if (activeEvents.includes('flood')) {
    config.weatherParticles = 'heavy_rain'
    config.skyColor = 0x445566
    config.fogNear = 8
  }
  if (activeEvents.includes('holiday')) {
    config.weatherParticles = 'fireworks'
  }
  if (activeEvents.includes('market_crash')) {
    config.ambientColor = 0xFF1100
    config.ambientIntensity = 0.1
    config.fogNear = 6
    config.weatherParticles = 'red_particles'
  }

  return config
}

function darkenColor(hex, factor) {
  const r = Math.floor(((hex >> 16) & 0xFF) * factor)
  const g = Math.floor(((hex >> 8) & 0xFF) * factor)
  const b = Math.floor((hex & 0xFF) * factor)
  return (r << 16) | (g << 8) | b
}
```

---

## FILE 3: `src/three/AssetRegistry.js`

**Mô tả:** Singleton quản lý tất cả GLTF model, texture, audio.
Lazy load — chỉ load khi cần. Cache sau khi load xong.

```javascript
import * as THREE from 'three'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader'
import { DRACOLoader } from 'three/examples/jsm/loaders/DRACOLoader'

class AssetRegistryClass {
  constructor() {
    this.models   = new Map()   // name → THREE.Group
    this.textures = new Map()   // name → THREE.Texture
    this.cache    = new Map()   // key → Promise (dedup concurrent loads)

    this.gltfLoader = new GLTFLoader()
    const dracoLoader = new DRACOLoader()
    dracoLoader.setDecoderPath('/draco/')
    this.gltfLoader.setDRACOLoader(dracoLoader)

    this.textureLoader = new THREE.TextureLoader()
  }

  // Load model, trả về clone (để nhiều instance dùng cùng geometry)
  async getModel(name) {
    if (this.models.has(name)) {
      return this.models.get(name).clone()
    }
    if (this.cache.has(name)) {
      const original = await this.cache.get(name)
      return original.clone()
    }

    const promise = new Promise((resolve, reject) => {
      this.gltfLoader.load(
        `/assets/models/${name}.glb`,
        (gltf) => {
          // Setup shadows cho tất cả mesh trong model
          gltf.scene.traverse(child => {
            if (child.isMesh) {
              child.castShadow = true
              child.receiveShadow = true
              // Optimize geometry
              if (child.geometry) {
                child.geometry.computeBoundingBox()
              }
            }
          })
          this.models.set(name, gltf.scene)
          resolve(gltf.scene)
        },
        undefined,
        (err) => {
          console.warn(`Model ${name} not found, using fallback`)
          resolve(this.createFallbackModel(name))
        }
      )
    })
    this.cache.set(name, promise)
    return (await promise).clone()
  }

  async getTexture(name) {
    if (this.textures.has(name)) return this.textures.get(name)
    return new Promise((resolve) => {
      this.textureLoader.load(
        `/assets/textures/${name}.jpg`,
        (tex) => {
          tex.wrapS = tex.wrapT = THREE.RepeatWrapping
          tex.repeat.set(4, 4)
          this.textures.set(name, tex)
          resolve(tex)
        },
        undefined,
        () => resolve(null)   // fallback: null texture, material dùng màu flat
      )
    })
  }

  // Fallback model khi file .glb chưa có — dùng primitive shapes
  // Đây là QUAN TRỌNG để development không bị blocked khi thiếu asset
  createFallbackModel(name) {
    const group = new THREE.Group()
    group.name = name

    const FALLBACKS = {
      // Nhân vật
      mentor:       this.makeCapsuleCharacter(0x4A90D9, 1.8),
      market_bot:   this.makeCapsuleCharacter(0x27AE60, 1.7),
      npc_customer: this.makeCapsuleCharacter(0xE67E22, 1.6),
      npc_trader:   this.makeCapsuleCharacter(0x8E44AD, 1.7),
      npc_official: this.makeCapsuleCharacter(0xC0392B, 1.8),

      // Môi trường Phiên Chợ
      market_stall: this.makeBox(2, 1.2, 1.5, 0xCC8844),
      fruit_display:this.makeBox(1.5, 0.6, 0.8, 0xFF6B35),
      umbrella:     this.makeUmbrella(0xFF4444),

      // Môi trường Sàn HOSE
      trading_desk: this.makeBox(3, 0.8, 1.2, 0x2C3E50),
      monitor:      this.makeBox(0.8, 0.6, 0.1, 0x1A1A2E),
      ticker_board: this.makeBox(4, 2, 0.1, 0x000000),

      // Môi trường CEO
      office_desk:  this.makeBox(2.5, 0.75, 1.2, 0x8B7355),
      whiteboard:   this.makeBox(3, 2, 0.05, 0xFFFFFF),
      chair:        this.makeChair(0x2C2C2C),

      // Môi trường Quốc Hội
      podium:       this.makeBox(1.5, 1.2, 1, 0x8B6914),
      seat:         this.makeChair(0x8B4513),

      // Default
      default:      this.makeBox(1, 1, 1, 0x888888),
    }

    const mesh = FALLBACKS[name] || FALLBACKS['default']
    group.add(mesh)
    return group
  }

  makeCapsuleCharacter(color, height) {
    const group = new THREE.Group()
    const mat = new THREE.MeshLambertMaterial({ color })
    // Body
    const body = new THREE.Mesh(
      new THREE.CylinderGeometry(0.25, 0.25, height * 0.55, 8),
      mat
    )
    body.position.y = height * 0.35
    // Head
    const head = new THREE.Mesh(
      new THREE.SphereGeometry(0.22, 12, 8),
      new THREE.MeshLambertMaterial({ color: 0xFFDBAC })
    )
    head.position.y = height * 0.75
    // Legs
    const legGeo = new THREE.CylinderGeometry(0.1, 0.1, height * 0.4, 6)
    const legMat = new THREE.MeshLambertMaterial({ color: 0x333333 })
    const legL = new THREE.Mesh(legGeo, legMat)
    const legR = new THREE.Mesh(legGeo, legMat)
    legL.position.set(-0.15, height * 0.1, 0)
    legR.position.set(0.15, height * 0.1, 0)
    group.add(body, head, legL, legR)
    group.castShadow = true
    return group
  }

  makeBox(w, h, d, color) {
    const mesh = new THREE.Mesh(
      new THREE.BoxGeometry(w, h, d),
      new THREE.MeshLambertMaterial({ color })
    )
    mesh.position.y = h / 2
    mesh.castShadow = true
    mesh.receiveShadow = true
    return mesh
  }

  makeUmbrella(color) {
    const group = new THREE.Group()
    const pole = new THREE.Mesh(
      new THREE.CylinderGeometry(0.04, 0.04, 2.5, 6),
      new THREE.MeshLambertMaterial({ color: 0x888888 })
    )
    pole.position.y = 1.25
    const top = new THREE.Mesh(
      new THREE.ConeGeometry(1.2, 0.4, 8),
      new THREE.MeshLambertMaterial({ color })
    )
    top.position.y = 2.7
    group.add(pole, top)
    return group
  }

  makeChair(color) {
    const group = new THREE.Group()
    const mat = new THREE.MeshLambertMaterial({ color })
    const seat = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.08, 0.6), mat)
    seat.position.y = 0.48
    const back = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.7, 0.06), mat)
    back.position.set(0, 0.88, -0.27)
    group.add(seat, back)
    return group
  }

  preloadScene(sceneName) {
    // Preload tất cả assets cho 1 scene trước khi switch
    const SCENE_ASSETS = {
      phienCho:   ['mentor','npc_customer','market_stall','fruit_display','umbrella'],
      sanHOSE:    ['mentor','market_bot','npc_trader','trading_desk','monitor','ticker_board'],
      ceoStartup: ['mentor','market_bot','office_desk','whiteboard','chair'],
      quocHoi:    ['mentor','npc_official','podium','seat'],
      arena:      ['mentor','market_bot','npc_trader'],
    }
    const assets = SCENE_ASSETS[sceneName] || []
    return Promise.all([
      ...assets.map(a => this.getModel(a)),
    ])
  }
}

export const AssetRegistry = new AssetRegistryClass()
```

---

## FILE 4: `src/three/CharacterManager.js`

**Mô tả:** Spawn, animate, điều khiển nhân vật dựa trên character state trong World State.
Subscribe vào Zustand, tự cập nhật khi state thay đổi.

```javascript
import * as THREE from 'three'
import { AssetRegistry } from './AssetRegistry'

export class CharacterManager {
  constructor(scene) {
    this.scene = scene
    this.instances = new Map()   // characterId → { group, mixer, actions, state }
    this.clock = new THREE.Clock()
  }

  // Gọi từ SceneOrchestrator mỗi khi characters state thay đổi
  async syncCharacters(charactersState) {
    const { mentor, marketBot, npcs } = charactersState

    await this.syncCharacter('mentor', mentor)
    await this.syncCharacter('marketBot', marketBot)

    // Sync NPCs — xóa hết cũ, spawn lại
    await this.syncNPCs(npcs)
  }

  async syncCharacter(id, config) {
    if (!config.visible) {
      this.removeCharacter(id)
      return
    }

    if (!this.instances.has(id)) {
      await this.spawnCharacter(id, config)
    } else {
      this.updateCharacterState(id, config.state)
    }
  }

  async spawnCharacter(id, config) {
    const modelName = this.resolveModelName(id, config)
    const group = await AssetRegistry.getModel(modelName)

    // Đặt vị trí
    const pos = this.resolvePosition(config.position, id)
    group.position.set(...pos)

    // Nhân vật mentor luôn nhìn về phía camera
    if (id === 'mentor') {
      group.rotation.y = Math.PI
    }

    this.scene.add(group)

    // Setup AnimationMixer nếu model có animations
    const mixer = new THREE.AnimationMixer(group)
    const actions = {}

    // Tạo procedural animations bằng code (khi không có file animation)
    actions.idle        = this.createIdleAnimation(mixer, group)
    actions.talking     = this.createTalkingAnimation(mixer, group)
    actions.excited     = this.createExcitedAnimation(mixer, group)
    actions.worried     = this.createWorriedAnimation(mixer, group)
    actions.celebrating = this.createCelebratingAnimation(mixer, group)
    actions.walking     = this.createWalkingAnimation(mixer, group)

    const instance = { group, mixer, actions, state: config.state }
    this.instances.set(id, instance)

    // Play animation mặc định
    this.playAnimation(id, config.state || 'idle')
  }

  async syncNPCs(npcs) {
    // Xóa NPC cũ không còn trong list
    const currentNPCIds = new Set(npcs.map(n => `npc_${n.id}`))
    for (const [id] of this.instances) {
      if (id.startsWith('npc_') && !currentNPCIds.has(id)) {
        this.removeCharacter(id)
      }
    }

    // Spawn NPC mới
    for (const npc of npcs) {
      const id = `npc_${npc.id}`
      if (!this.instances.has(id)) {
        await this.spawnCharacter(id, {
          ...npc,
          visible: true,
          position: npc.position,
        })
      }
    }
  }

  removeCharacter(id) {
    if (!this.instances.has(id)) return
    const { group } = this.instances.get(id)
    this.scene.remove(group)
    group.traverse(child => {
      if (child.geometry) child.geometry.dispose()
      if (child.material) child.material.dispose()
    })
    this.instances.delete(id)
  }

  updateCharacterState(id, newState) {
    const instance = this.instances.get(id)
    if (!instance || instance.state === newState) return
    instance.state = newState
    this.playAnimation(id, newState)
  }

  playAnimation(id, stateName) {
    const instance = this.instances.get(id)
    if (!instance) return
    const { actions } = instance

    // Fade out tất cả actions đang chạy
    Object.values(actions).forEach(a => a?.fadeOut(0.3))

    // Fade in action mới
    const target = actions[stateName] || actions.idle
    if (target) {
      target.reset().fadeIn(0.3).play()
    }
  }

  // ═══════════════════════════════
  // PROCEDURAL ANIMATIONS
  // Tạo animation bằng code, không cần file .fbx hay .bvh
  // Dùng AnimationClip + VectorKeyframeTrack
  // ═══════════════════════════════

  createIdleAnimation(mixer, group) {
    // Thở nhẹ — body scale theo trục Y
    const track = new THREE.NumberKeyframeTrack(
      '.scale[y]',
      [0, 1, 2],
      [1.0, 1.02, 1.0]
    )
    const clip = new THREE.AnimationClip('idle', 2, [track])
    const action = mixer.clipAction(clip)
    action.setLoop(THREE.LoopRepeat)
    return action
  }

  createTalkingAnimation(mixer, group) {
    // Head bob nhẹ khi nói
    const headBone = group.getObjectByName('Head') || group.children[0]
    const tracks = [
      new THREE.QuaternionKeyframeTrack(
        `${headBone.name}.quaternion`,
        [0, 0.15, 0.3, 0.45, 0.6],
        [
          0, 0, 0, 1,
          0, 0.05, 0, 0.9987,
          0, 0, 0, 1,
          0, -0.04, 0, 0.9992,
          0, 0, 0, 1,
        ]
      )
    ]
    const clip = new THREE.AnimationClip('talking', 0.6, tracks)
    const action = mixer.clipAction(clip)
    action.setLoop(THREE.LoopRepeat)
    return action
  }

  createExcitedAnimation(mixer, group) {
    // Jump nhỏ
    const track = new THREE.VectorKeyframeTrack(
      '.position',
      [0, 0.2, 0.4, 0.6],
      [
        group.position.x, group.position.y, group.position.z,
        group.position.x, group.position.y + 0.3, group.position.z,
        group.position.x, group.position.y, group.position.z,
        group.position.x, group.position.y, group.position.z,
      ]
    )
    const clip = new THREE.AnimationClip('excited', 0.6, [track])
    const action = mixer.clipAction(clip)
    action.setLoop(THREE.LoopRepeat)
    return action
  }

  createWorriedAnimation(mixer, group) {
    // Lắc đầu
    const track = new THREE.NumberKeyframeTrack(
      '.rotation[y]',
      [0, 0.2, 0.4, 0.6, 0.8],
      [0, 0.1, 0, -0.1, 0]
    )
    const clip = new THREE.AnimationClip('worried', 0.8, [track])
    const action = mixer.clipAction(clip)
    action.setLoop(THREE.LoopRepeat)
    return action
  }

  createCelebratingAnimation(mixer, group) {
    const tracks = [
      new THREE.VectorKeyframeTrack(
        '.position',
        [0, 0.25, 0.5, 0.75, 1.0],
        [
          group.position.x, group.position.y, group.position.z,
          group.position.x, group.position.y + 0.5, group.position.z,
          group.position.x, group.position.y, group.position.z,
          group.position.x, group.position.y + 0.3, group.position.z,
          group.position.x, group.position.y, group.position.z,
        ]
      )
    ]
    const clip = new THREE.AnimationClip('celebrating', 1.0, [track])
    const action = mixer.clipAction(clip)
    action.setLoop(THREE.LoopRepeat)
    return action
  }

  createWalkingAnimation(mixer, group) {
    // Bob lên xuống khi đi bộ
    const track = new THREE.NumberKeyframeTrack(
      '.position[y]',
      [0, 0.25, 0.5],
      [group.position.y, group.position.y + 0.08, group.position.y]
    )
    const clip = new THREE.AnimationClip('walking', 0.5, [track])
    const action = mixer.clipAction(clip)
    action.setLoop(THREE.LoopRepeat)
    return action
  }

  resolveModelName(id, config) {
    const MAP = {
      mentor: 'mentor',
      marketBot: config.type === 'broker' ? 'market_bot' : 'npc_trader',
    }
    if (id.startsWith('npc_')) return `npc_${config.type || 'customer'}`
    return MAP[id] || 'mentor'
  }

  resolvePosition(positionKey, id) {
    const POSITIONS = {
      right:   [4, 0, 1],
      left:    [-4, 0, 1],
      center:  [0, 0, 0],
      far:     [0, 0, -5],
    }
    return POSITIONS[positionKey] || [0, 0, 0]
  }

  // Gọi mỗi frame trong animate loop
  update(delta) {
    for (const { mixer } of this.instances.values()) {
      mixer.update(delta)
    }
  }

  dispose() {
    for (const [id] of this.instances) {
      this.removeCharacter(id)
    }
  }
}
```

---

## FILE 5: `src/three/EnvironmentManager.js`

**Mô tả:** Xây dựng môi trường 3D (ground, props, lights, particles) dựa trên scene config.

```javascript
import * as THREE from 'three'
import { AssetRegistry } from './AssetRegistry'

export class EnvironmentManager {
  constructor(scene) {
    this.scene = scene
    this.envObjects = []     // Theo dõi để cleanup
    this.particles = null
    this.lights = {}
  }

  async buildEnvironment(config) {
    // Cleanup môi trường cũ
    this.dispose()

    // 1. Sky và fog
    this.scene.background = new THREE.Color(config.skyColor)
    this.scene.fog = new THREE.Fog(config.fogColor, config.fogNear, config.fogFar)

    // 2. Ánh sáng
    this.buildLighting(config)

    // 3. Mặt đất
    await this.buildGround(config)

    // 4. Props môi trường
    await this.buildEnvironmentProps(config.environment)

    // 5. Particle effects
    if (config.weatherParticles) {
      this.buildParticles(config.weatherParticles)
    }
  }

  buildLighting(config) {
    // Ambient light
    const ambient = new THREE.AmbientLight(config.ambientColor, config.ambientIntensity)
    this.scene.add(ambient)
    this.lights.ambient = ambient
    this.envObjects.push(ambient)

    // Directional light (mặt trời)
    const sun = new THREE.DirectionalLight(config.sunColor, config.sunIntensity)
    sun.position.set(...config.sunPosition)
    sun.castShadow = true
    sun.shadow.mapSize.set(2048, 2048)
    sun.shadow.camera.near = 0.5
    sun.shadow.camera.far = 100
    sun.shadow.camera.left = -20
    sun.shadow.camera.right = 20
    sun.shadow.camera.top = 20
    sun.shadow.camera.bottom = -20
    this.scene.add(sun)
    this.lights.sun = sun
    this.envObjects.push(sun)

    // Hemisphere light (trời + đất)
    const hemi = new THREE.HemisphereLight(
      config.skyColor, config.groundColor, 0.4
    )
    this.scene.add(hemi)
    this.envObjects.push(hemi)
  }

  async buildGround(config) {
    const texture = await AssetRegistry.getTexture(config.groundTexture)
    const mat = texture
      ? new THREE.MeshLambertMaterial({ map: texture })
      : new THREE.MeshLambertMaterial({ color: config.groundColor })

    const ground = new THREE.Mesh(
      new THREE.PlaneGeometry(80, 80),
      mat
    )
    ground.rotation.x = -Math.PI / 2
    ground.receiveShadow = true
    ground.name = 'ground'
    this.scene.add(ground)
    this.envObjects.push(ground)
  }

  async buildEnvironmentProps(environmentType) {
    const builders = {
      market:        () => this.buildMarketScene(),
      trading_floor: () => this.buildTradingFloorScene(),
      office:        () => this.buildOfficeScene(),
      parliament:    () => this.buildParliamentScene(),
      arena:         () => this.buildArenaScene(),
    }
    const builder = builders[environmentType]
    if (builder) await builder()
  }

  async buildMarketScene() {
    // Dãy sạp chợ theo hàng
    const stallPositions = [
      [-4, 0, -2], [-1.5, 0, -2], [1.5, 0, -2], [4, 0, -2],
      [-4, 0, 2],  [-1.5, 0, 2],  [1.5, 0, 2],  [4, 0, 2],
    ]
    for (const pos of stallPositions) {
      const stall = await AssetRegistry.getModel('market_stall')
      stall.position.set(...pos)
      this.scene.add(stall)
      this.envObjects.push(stall)

      // Thêm trái cây/hàng hoá lên mỗi sạp
      const display = await AssetRegistry.getModel('fruit_display')
      display.position.set(pos[0], 0, pos[2] - 0.3)
      this.scene.add(display)
      this.envObjects.push(display)

      // Ô che
      const umbrella = await AssetRegistry.getModel('umbrella')
      umbrella.position.set(pos[0], 0, pos[2])
      this.scene.add(umbrella)
      this.envObjects.push(umbrella)
    }

    // Đèn lồng trang trí
    this.addPointLights([
      { pos: [0, 4, 0],   color: 0xFFAA00, intensity: 1.5 },
      { pos: [-3, 4, 0],  color: 0xFF4400, intensity: 1.0 },
      { pos: [3, 4, 0],   color: 0xFFCC00, intensity: 1.0 },
    ])
  }

  async buildTradingFloorScene() {
    // Bàn giao dịch theo hàng
    const deskRows = [
      [-4, 0, -3], [0, 0, -3], [4, 0, -3],
      [-4, 0, 0],  [0, 0, 0],  [4, 0, 0],
    ]
    for (const pos of deskRows) {
      const desk = await AssetRegistry.getModel('trading_desk')
      desk.position.set(...pos)
      this.scene.add(desk)
      this.envObjects.push(desk)

      // Monitor trên mỗi bàn
      for (let i = -1; i <= 1; i++) {
        const monitor = await AssetRegistry.getModel('monitor')
        monitor.position.set(pos[0] + i * 0.9, 0.8, pos[2] - 0.4)
        this.scene.add(monitor)
        this.envObjects.push(monitor)

        // Màn hình phát sáng xanh
        monitor.traverse(child => {
          if (child.isMesh) {
            child.material = new THREE.MeshStandardMaterial({
              color: 0x001122,
              emissive: 0x00FF88,
              emissiveIntensity: 0.3,
            })
          }
        })
      }
    }

    // Bảng ticker lớn trên tường
    const ticker = await AssetRegistry.getModel('ticker_board')
    ticker.position.set(0, 4, -8)
    ticker.traverse(child => {
      if (child.isMesh) {
        child.material = new THREE.MeshStandardMaterial({
          color: 0x000000,
          emissive: 0x00FF00,
          emissiveIntensity: 0.5,
        })
      }
    })
    this.scene.add(ticker)
    this.envObjects.push(ticker)

    // Point lights màu xanh lam
    this.addPointLights([
      { pos: [0, 6, 0],   color: 0x0044FF, intensity: 1.0 },
      { pos: [-5, 4, -3], color: 0x00FFFF, intensity: 0.8 },
      { pos: [5, 4, -3],  color: 0x00FFFF, intensity: 0.8 },
    ])
  }

  async buildOfficeScene() {
    // Bàn làm việc CEO
    const desk = await AssetRegistry.getModel('office_desk')
    desk.position.set(-1.5, 0, 0)
    this.scene.add(desk)
    this.envObjects.push(desk)

    // Bảng trắng
    const wb = await AssetRegistry.getModel('whiteboard')
    wb.position.set(0, 1, -4)
    this.scene.add(wb)
    this.envObjects.push(wb)

    // Ghế ngồi xung quanh
    const chairPositions = [
      [1, 0, 1], [2, 0, 0], [2, 0, 2], [1, 0, 3]
    ]
    for (const pos of chairPositions) {
      const chair = await AssetRegistry.getModel('chair')
      chair.position.set(...pos)
      this.scene.add(chair)
      this.envObjects.push(chair)
    }

    // Natural lighting
    this.addPointLights([
      { pos: [0, 5, 0],  color: 0xFFFFEE, intensity: 0.8 },
      { pos: [-3, 4, 2], color: 0xFFFFCC, intensity: 0.5 },
    ])
  }

  async buildParliamentScene() {
    // Bục phát biểu
    const podium = await AssetRegistry.getModel('podium')
    podium.position.set(0, 0, -3)
    this.scene.add(podium)
    this.envObjects.push(podium)

    // Ghế đại biểu — bố trí hình vòng cung
    const seatCount = 12
    for (let i = 0; i < seatCount; i++) {
      const angle = (i / seatCount) * Math.PI - Math.PI / 2
      const row = Math.floor(i / 6)
      const radius = 5 + row * 2
      const seat = await AssetRegistry.getModel('seat')
      seat.position.set(
        Math.cos(angle) * radius,
        0,
        Math.sin(angle) * radius + 1
      )
      seat.lookAt(0, 0, -3)
      this.scene.add(seat)
      this.envObjects.push(seat)
    }

    // Ánh sáng trang trọng
    this.addPointLights([
      { pos: [0, 8, -3],  color: 0xFFDD88, intensity: 2.0 },
      { pos: [-4, 5, 0],  color: 0xFFCC44, intensity: 0.8 },
      { pos: [4, 5, 0],   color: 0xFFCC44, intensity: 0.8 },
    ])
  }

  async buildArenaScene() {
    // Sàn lưới neon
    const gridHelper = new THREE.GridHelper(40, 40, 0xFF0044, 0x220011)
    this.scene.add(gridHelper)
    this.envObjects.push(gridHelper)

    // Cột neon
    const neonPositions = [
      [-10, 0, -10], [10, 0, -10], [-10, 0, 10], [10, 0, 10]
    ]
    for (const pos of neonPositions) {
      const pillar = new THREE.Mesh(
        new THREE.CylinderGeometry(0.1, 0.1, 8, 6),
        new THREE.MeshStandardMaterial({
          color: 0xFF0044,
          emissive: 0xFF0044,
          emissiveIntensity: 1.0,
        })
      )
      pillar.position.set(...pos)
      pillar.position.y = 4
      this.scene.add(pillar)
      this.envObjects.push(pillar)
    }

    // Lights màu đỏ
    this.addPointLights([
      { pos: [0, 5, 0],    color: 0xFF0044, intensity: 2.0 },
      { pos: [-8, 4, -8],  color: 0xFF4400, intensity: 1.5 },
      { pos: [8, 4, -8],   color: 0x4400FF, intensity: 1.5 },
    ])
  }

  addPointLights(lights) {
    for (const { pos, color, intensity } of lights) {
      const light = new THREE.PointLight(color, intensity, 15)
      light.position.set(...pos)
      this.scene.add(light)
      this.envObjects.push(light)
    }
  }

  buildParticles(type) {
    const configs = {
      dark_rain:     { count: 2000, color: 0x334455, size: 0.04, speed: 0.15, spread: 30, angle: 0.1 },
      heavy_rain:    { count: 4000, color: 0x5577AA, size: 0.03, speed: 0.25, spread: 40, angle: 0.15 },
      confetti:      { count: 500,  color: 0xFFDD00, size: 0.15, speed: -0.03, spread: 20, angle: 0 },
      neon_particles:{ count: 1000, color: 0xFF0066, size: 0.08, speed: 0.02, spread: 25, angle: 0 },
      red_particles:  { count: 1500, color: 0xFF2200, size: 0.06, speed: 0.05, spread: 25, angle: 0 },
      fireworks:     { count: 300,  color: 0xFFAA00, size: 0.2,  speed: -0.05, spread: 15, angle: 0 },
    }
    const cfg = configs[type] || configs.dark_rain

    const geo = new THREE.BufferGeometry()
    const positions = new Float32Array(cfg.count * 3)
    const velocities = new Float32Array(cfg.count * 3)

    for (let i = 0; i < cfg.count; i++) {
      positions[i * 3]     = (Math.random() - 0.5) * cfg.spread
      positions[i * 3 + 1] = Math.random() * 15
      positions[i * 3 + 2] = (Math.random() - 0.5) * cfg.spread
      velocities[i * 3]     = (Math.random() - 0.5) * cfg.angle
      velocities[i * 3 + 1] = -cfg.speed
      velocities[i * 3 + 2] = (Math.random() - 0.5) * cfg.angle
    }

    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3))
    geo.setAttribute('velocity', new THREE.BufferAttribute(velocities, 3))

    const mat = new THREE.PointsMaterial({
      color: cfg.color, size: cfg.size,
      transparent: true, opacity: 0.7,
      depthWrite: false,
    })

    this.particles = new THREE.Points(geo, mat)
    this.particles.userData.velocities = velocities
    this.particles.userData.spread = cfg.spread
    this.scene.add(this.particles)
  }

  // Gọi mỗi frame — cập nhật particles
  updateParticles(delta) {
    if (!this.particles) return
    const pos = this.particles.geometry.attributes.position.array
    const vel = this.particles.userData.velocities
    const spread = this.particles.userData.spread

    for (let i = 0; i < pos.length; i += 3) {
      pos[i]     += vel[i]
      pos[i + 1] += vel[i + 1]
      pos[i + 2] += vel[i + 2]

      // Reset nếu rơi quá thấp hoặc bay ra ngoài
      if (pos[i + 1] < -1) {
        pos[i]     = (Math.random() - 0.5) * spread
        pos[i + 1] = 14 + Math.random() * 3
        pos[i + 2] = (Math.random() - 0.5) * spread
      }
    }
    this.particles.geometry.attributes.position.needsUpdate = true
  }

  // Smooth transition lights khi world state thay đổi
  transitionLighting(newConfig, duration = 1000) {
    const start = Date.now()
    const fromAmbient = this.lights.ambient?.color.clone()
    const toAmbient   = new THREE.Color(newConfig.ambientColor)

    const tick = () => {
      const t = Math.min(1, (Date.now() - start) / duration)
      if (this.lights.ambient) {
        this.lights.ambient.color.lerpColors(fromAmbient, toAmbient, t)
        this.lights.ambient.intensity = THREE.MathUtils.lerp(
          this.lights.ambient.intensity,
          newConfig.ambientIntensity,
          t
        )
      }
      if (t < 1) requestAnimationFrame(tick)
    }
    tick()
  }

  dispose() {
    for (const obj of this.envObjects) {
      this.scene.remove(obj)
      if (obj.geometry) obj.geometry.dispose()
      if (obj.material) {
        if (Array.isArray(obj.material)) obj.material.forEach(m => m.dispose())
        else obj.material.dispose()
      }
    }
    this.envObjects = []
    if (this.particles) {
      this.scene.remove(this.particles)
      this.particles.geometry.dispose()
      this.particles.material.dispose()
      this.particles = null
    }
    Object.values(this.lights).forEach(l => this.scene.remove(l))
    this.lights = {}
  }
}
```

---

## FILE 6: `src/three/SceneOrchestrator.js`

**Mô tả:** Bộ điều phối trung tâm. Subscribe Zustand, gọi các manager.
Đây là file "keo dán" toàn bộ hệ thống lại với nhau.

```javascript
import * as THREE from 'three'
import { SCENE_CONFIGS, resolveSceneConfig } from './SceneConfig'
import { CharacterManager }  from './CharacterManager'
import { EnvironmentManager } from './EnvironmentManager'
import { AssetRegistry }      from './AssetRegistry'
import { useWorldState }       from './WorldStateStore'

export class SceneOrchestrator {
  constructor(canvas) {
    // ─── Three.js core ───
    this.renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      powerPreference: 'high-performance',
    })
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    this.renderer.shadowMap.enabled = true
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap
    this.renderer.outputEncoding = THREE.sRGBEncoding
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping
    this.renderer.toneMappingExposure = 1.0

    this.scene  = new THREE.Scene()
    this.camera = new THREE.PerspectiveCamera(60, 1, 0.1, 500)

    this.clock         = new THREE.Clock()
    this.animFrameId   = null
    this.isDisposed    = false

    // ─── Managers ───
    this.envManager  = new EnvironmentManager(this.scene)
    this.charManager = new CharacterManager(this.scene)

    // ─── State tracking ───
    this.currentGame     = null
    this.currentEvents   = []
    this.currentPhase    = null
    this.isTransitioning = false

    // ─── Init ───
    this.resize()
    this.startAnimationLoop()
    this.subscribeToWorldState()
    this.loadInitialScene()
  }

  // ═══════════════════════════════════════
  // ZUSTAND SUBSCRIPTION
  // Đây là trái tim của toàn bộ hệ thống
  // ═══════════════════════════════════════
  subscribeToWorldState() {
    const store = useWorldState

    // Theo dõi activeGame thay đổi → switch scene
    store.subscribe(
      state => state.activeGame,
      (newGame, prevGame) => {
        if (newGame !== prevGame) this.switchScene(newGame)
      }
    )

    // Theo dõi macro thay đổi → update lighting/particles
    store.subscribe(
      state => state.macro,
      (newMacro) => {
        if (this.isDisposed) return
        const config = this.getCurrentConfig()
        const resolved = resolveSceneConfig(config, useWorldState.getState())
        this.envManager.transitionLighting(resolved, 800)
      }
    )

    // Theo dõi game phase → dramatic scene changes
    store.subscribe(
      state => state.gamePhase,
      (newPhase, prevPhase) => {
        if (newPhase !== prevPhase) this.onGamePhaseChange(newPhase)
      }
    )

    // Theo dõi active events → environment events
    store.subscribe(
      state => state.activeEvents,
      (events) => this.onEventsChange(events)
    )

    // Theo dõi characters → spawn/update nhân vật
    store.subscribe(
      state => state.characters,
      (chars) => this.charManager.syncCharacters(chars)
    )
  }

  async loadInitialScene() {
    const state = useWorldState.getState()
    await this.switchScene(state.activeGame)
  }

  async switchScene(gameName) {
    if (this.isTransitioning) return
    this.isTransitioning = true

    // 1. Preload assets cho scene mới
    await AssetRegistry.preloadScene(gameName)

    // 2. Fade out (optional — dùng CSS overlay từ React)
    useWorldState.getState().setGamePhase?.('transitioning')

    // 3. Clear scene cũ
    this.envManager.dispose()
    this.charManager.dispose()

    // 4. Build scene mới
    const config = SCENE_CONFIGS[gameName] || SCENE_CONFIGS.phienCho
    const worldState = useWorldState.getState()
    const resolved = resolveSceneConfig(config, worldState)

    await this.envManager.buildEnvironment(resolved)
    await this.charManager.syncCharacters(worldState.characters)

    // 5. Di chuyển camera đến vị trí mới
    this.moveCameraTo(resolved.cameraPos, resolved.cameraTarget, 1200)

    this.currentGame = gameName
    this.isTransitioning = false
  }

  onGamePhaseChange(phase) {
    const worldState = useWorldState.getState()
    const config = this.getCurrentConfig()
    const resolved = resolveSceneConfig(config, worldState)

    // Rebuild particles nếu phase thay đổi
    this.envManager.dispose()
    this.envManager.buildEnvironment(resolved)

    // Cập nhật trạng thái nhân vật theo phase
    const phaseCharacterState = {
      intro:        'idle',
      playing:      'idle',
      crisis:       'worried',
      victory:      'celebrating',
      defeat:       'worried',
    }
    const charState = phaseCharacterState[phase] || 'idle'
    useWorldState.getState().updateCharacter('mentor', { state: charState })
  }

  onEventsChange(events) {
    const worldState = useWorldState.getState()
    const config = this.getCurrentConfig()
    const resolved = resolveSceneConfig(config, worldState)

    // Chỉ rebuild particles, không rebuild cả scene
    if (this.envManager.particles) {
      this.envManager.buildParticles(resolved.weatherParticles)
    } else if (resolved.weatherParticles) {
      this.envManager.buildParticles(resolved.weatherParticles)
    }
  }

  getCurrentConfig() {
    const game = useWorldState.getState().activeGame
    return SCENE_CONFIGS[game] || SCENE_CONFIGS.phienCho
  }

  // ═══════════════════════════════
  // CAMERA ANIMATION
  // ═══════════════════════════════
  moveCameraTo(targetPos, targetLook, duration = 1000) {
    const startPos  = this.camera.position.clone()
    const endPos    = new THREE.Vector3(...targetPos)
    const lookAt    = new THREE.Vector3(...targetLook)
    const startTime = Date.now()

    const animate = () => {
      const t = Math.min(1, (Date.now() - startTime) / duration)
      const ease = t < 0.5 ? 2*t*t : -1+(4-2*t)*t  // easeInOutQuad

      this.camera.position.lerpVectors(startPos, endPos, ease)
      this.camera.lookAt(lookAt)

      if (t < 1) requestAnimationFrame(animate)
    }
    animate()
  }

  // ═══════════════════════════════
  // RENDER LOOP
  // ═══════════════════════════════
  startAnimationLoop() {
    const animate = () => {
      if (this.isDisposed) return
      this.animFrameId = requestAnimationFrame(animate)

      const delta = this.clock.getDelta()

      this.charManager.update(delta)
      this.envManager.updateParticles(delta)

      this.renderer.render(this.scene, this.camera)
    }
    animate()
  }

  resize() {
    const canvas = this.renderer.domElement
    const parent = canvas.parentElement
    if (!parent) return
    const w = parent.clientWidth
    const h = parent.clientHeight || 400
    this.renderer.setSize(w, h, false)
    this.camera.aspect = w / h
    this.camera.updateProjectionMatrix()
  }

  dispose() {
    this.isDisposed = true
    cancelAnimationFrame(this.animFrameId)
    this.envManager.dispose()
    this.charManager.dispose()
    this.renderer.dispose()
  }
}
```

---

## FILE 7: `src/three/GameCanvas.jsx`

**Mô tả:** React component duy nhất bọc toàn bộ Three.js system.
Dán vào bất kỳ đâu trong layout, nó tự connect World State và render.

```jsx
import { useEffect, useRef } from 'react'
import { SceneOrchestrator } from './SceneOrchestrator'
import { useWorldState } from './WorldStateStore'

export default function GameCanvas({ className = '' }) {
  const canvasRef = useRef(null)
  const orchestratorRef = useRef(null)
  const activeGame = useWorldState(s => s.activeGame)
  const gamePhase  = useWorldState(s => s.gamePhase)

  useEffect(() => {
    if (!canvasRef.current) return
    orchestratorRef.current = new SceneOrchestrator(canvasRef.current)

    const handleResize = () => orchestratorRef.current?.resize()
    window.addEventListener('resize', handleResize)

    return () => {
      window.removeEventListener('resize', handleResize)
      orchestratorRef.current?.dispose()
    }
  }, [])

  // Overlay màu khi transition
  const overlayClass = gamePhase === 'crisis'
    ? 'bg-red-900/20'
    : gamePhase === 'victory'
    ? 'bg-yellow-400/10'
    : 'bg-transparent'

  return (
    <div className={`relative w-full h-full ${className}`}>
      <canvas
        ref={canvasRef}
        className="w-full h-full block"
        style={{ touchAction: 'none' }}
      />
      {/* Transition overlay */}
      <div
        className={`absolute inset-0 pointer-events-none transition-all duration-700 ${overlayClass}`}
      />
      {/* Game phase label */}
      {gamePhase === 'crisis' && (
        <div className="absolute top-4 left-1/2 -translate-x-1/2 px-4 py-1 bg-red-600 text-white text-sm rounded-full animate-pulse">
          ⚠ Khủng hoảng thị trường
        </div>
      )}
    </div>
  )
}
```

---

## FILE 8: `src/three/useSceneController.js`

**Mô tả:** React hook — dùng ở bất kỳ component nào để điều khiển scene.

```javascript
import { useWorldState } from './WorldStateStore'

// Hook dùng trong game components để trigger scene changes
export function useSceneController() {
  const {
    setActiveGame,
    setGamePhase,
    triggerEvent,
    clearEvent,
    updateCharacter,
    updateMacro,
    spawnNPC,
    clearNPCs,
  } = useWorldState()

  return {
    // Switch scene khi chuyển game
    switchToGame: (game) => setActiveGame(game),

    // Trigger crisis mode
    triggerCrisis: () => {
      setGamePhase('crisis')
      triggerEvent('market_crash')
      updateCharacter('mentor', { state: 'worried' })
    },

    // Trigger victory
    triggerVictory: () => {
      setGamePhase('victory')
      updateCharacter('mentor', { state: 'celebrating' })
    },

    // Thay đổi thời tiết
    setWeather: (weather) => updateMacro({ weather }),
    setTimeOfDay: (time) => updateMacro({ timeOfDay: time }),

    // Cập nhật market data → scene tự thay đổi
    updateMarket: (data) => updateMacro(data),

    // Mentor nói chuyện
    mentorSpeak: () => updateCharacter('mentor', { state: 'talking' }),
    mentorIdle: ()   => updateCharacter('mentor', { state: 'idle' }),
    mentorExcited: () => updateCharacter('mentor', { state: 'excited' }),

    // Spawn NPC
    spawnCrowd: (count, type = 'customer') => {
      clearNPCs()
      for (let i = 0; i < count; i++) {
        spawnNPC({
          id: `npc_${i}`,
          type,
          position: [
            (Math.random() - 0.5) * 8,
            0,
            (Math.random() - 0.5) * 6
          ],
          state: 'idle',
          mood: Math.random() > 0.5 ? 'happy' : 'neutral',
        })
      }
    },

    // Trigger events
    floodEvent:     () => triggerEvent('flood'),
    holidayEvent:   () => triggerEvent('holiday'),
    ipoEvent:       () => triggerEvent('ipo'),
    clearAllEvents: () => useWorldState.getState().activeEvents.forEach(clearEvent),
  }
}
```

---

## CÁCH SỬ DỤNG TRONG GAME

```jsx
// Ví dụ trong PhienChoGame.jsx
import GameCanvas from '../three/GameCanvas'
import { useSceneController } from '../three/useSceneController'

export default function PhienChoGame() {
  const scene = useSceneController()

  useEffect(() => {
    scene.switchToGame('phienCho')
    scene.spawnCrowd(8, 'customer')
    scene.setTimeOfDay('morning')
  }, [])

  const handleCrisis = () => {
    scene.triggerCrisis()
    scene.setWeather('storm')
    // Scene tự động tối, mưa, nhân vật lo lắng
  }

  const handleVictory = () => {
    scene.triggerVictory()
    // Confetti, nhân vật nhảy mừng
  }

  return (
    <div className="flex h-full">
      <GameCanvas className="flex-1" />
      <div className="w-80 p-4 bg-gray-900">
        {/* Game UI */}
        <button onClick={handleCrisis}>Trigger Crisis</button>
        <button onClick={handleVictory}>Win Game</button>
      </div>
    </div>
  )
}
```

---

## DEPENDENCIES CẦN CÀI

```bash
npm install three @types/three zustand
```

## FOLDER STRUCTURE KẾT QUẢ

```
src/
  three/
    WorldStateStore.js      ← Zustand store
    SceneConfig.js          ← Config từng scene + resolver
    AssetRegistry.js        ← Model/texture loader + fallbacks
    CharacterManager.js     ← Spawn + animate nhân vật
    EnvironmentManager.js   ← Môi trường + lights + particles
    SceneOrchestrator.js    ← Bộ điều phối trung tâm
    GameCanvas.jsx          ← React component
    useSceneController.js   ← Hook để điều khiển từ bên ngoài

public/
  assets/
    models/     ← .glb files (optional — có fallback shapes)
    textures/   ← .jpg/.png textures (optional)
  draco/        ← Draco decoder files
```

---

## LƯU Ý QUAN TRỌNG CHO CODEX

1. **KHÔNG cần file .glb để chạy** — AssetRegistry có fallback shapes bằng Three.js primitives. Build được ngay.

2. **Mọi thay đổi game logic chỉ cần gọi useSceneController** — không động vào Three.js code.

3. **Để thêm scene mới**, chỉ cần thêm entry vào `SCENE_CONFIGS` trong SceneConfig.js.

4. **Để thêm NPC mới**, chỉ cần thêm entry vào `FALLBACKS` trong AssetRegistry và gọi `spawnNPC()`.

5. **Khi có file .glb thật**, đặt vào `public/assets/models/[name].glb` — AssetRegistry tự load, fallback bị bỏ qua.
