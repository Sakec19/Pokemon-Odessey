// Synthesized Web Audio API sound engine for crisp, zero-dependency arcade audio

class SoundEngine {
  private ctx: AudioContext | null = null;
  private muted = false;
  private bgm: HTMLAudioElement | null = null;
  private currentTheme: string = 'overworld';
  private isPlayingMusic = false;
  private readonly bgmUrl = '/assets/aistudio/pokemon-theme-instrumental_676c302f.mp3';

  constructor() {
    try {
      const saved = localStorage.getItem('pokebros_muted');
      if (saved === '1') this.muted = true;
    } catch {
      // ignore storage errors
    }
  }

  public getMuted(): boolean {
    return this.muted;
  }

  public setMuted(mute: boolean): void {
    this.muted = mute;
    try {
      localStorage.setItem('pokebros_muted', mute ? '1' : '0');
    } catch {
      // ignore
    }
    if (mute) {
      if (this.bgm) this.bgm.pause();
    } else if (this.isPlayingMusic) {
      this.startMusic(this.currentTheme);
    }
  }

  public unlock(): void {
    if (!this.ctx && typeof window !== 'undefined') {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    if (this.isPlayingMusic && !this.muted && this.bgm && this.bgm.paused) {
      this.bgm.play().catch(() => {});
    }
  }

  private tone(
    freq: number,
    endFreq: number,
    duration: number,
    type: OscillatorType = 'triangle',
    volume = 0.14,
    delay = 0
  ): void {
    if (this.muted || !this.ctx || this.ctx.state !== 'running') return;
    const now = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(Math.max(40, freq), now);
    if (endFreq !== freq) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), now + duration);
    }
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  public playJump(evolved = false): void {
    this.unlock();
    const base = evolved ? 220 : 280;
    this.tone(base, base * 2.15, 0.14, 'square', 0.07);
    this.tone(base * 1.5, base * 2.5, 0.11, 'triangle', 0.08, 0.02);
  }

  public playCoin(): void {
    this.unlock();
    this.tone(988, 988, 0.07, 'square', 0.08, 0);
    this.tone(1319, 1319, 0.22, 'square', 0.08, 0.065);
  }

  public playStomp(): void {
    this.unlock();
    this.tone(240, 65, 0.12, 'triangle', 0.18, 0);
    this.tone(420, 180, 0.08, 'square', 0.08, 0.01);
  }

  public playBump(): void {
    this.unlock();
    this.tone(140, 72, 0.09, 'triangle', 0.15, 0);
  }

  public playBreakBrick(): void {
    this.unlock();
    this.tone(190, 55, 0.14, 'sawtooth', 0.12, 0);
    this.tone(130, 42, 0.18, 'square', 0.08, 0.03);
  }

  public playPowerUpSpawn(): void {
    this.unlock();
    const notes = [392, 494, 587, 784];
    notes.forEach((n, i) => this.tone(n, n * 1.02, 0.08, 'triangle', 0.1, i * 0.055));
  }

  public playEvolve(): void {
    this.unlock();
    const seq = [392, 494, 587, 784, 659, 784, 1047];
    seq.forEach((n, i) => {
      this.tone(n, n, 0.12, 'triangle', 0.13, i * 0.075);
      this.tone(n / 2, n / 2, 0.12, 'square', 0.04, i * 0.075);
    });
  }

  public playMegaTransform(): void {
    this.unlock();
    const seq = [262, 330, 392, 523, 659, 784, 1047, 1319];
    seq.forEach((n, i) => {
      this.tone(n, n * 1.05, 0.22, 'sawtooth', 0.07, i * 0.055);
      this.tone(n * 1.5, n * 1.52, 0.25, 'triangle', 0.09, i * 0.055);
    });
    this.tone(130, 520, 0.5, 'sine', 0.16, 0);
  }

  public playSwap(pokemonId: string): void {
    this.unlock();
    if (pokemonId === 'fire') {
      this.tone(360, 620, 0.12, 'sawtooth', 0.06);
      this.tone(620, 740, 0.1, 'triangle', 0.09, 0.05);
    } else if (pokemonId === 'water') {
      this.tone(300, 720, 0.14, 'sine', 0.11);
      this.tone(480, 360, 0.12, 'triangle', 0.07, 0.06);
    } else if (pokemonId === 'grass') {
      this.tone(440, 660, 0.1, 'triangle', 0.1);
      this.tone(554, 880, 0.12, 'sine', 0.09, 0.05);
    } else {
      // Electric spark chime for Pichu / Pikachu / Raichu
      this.tone(880, 1320, 0.08, 'sawtooth', 0.06);
      this.tone(1175, 1760, 0.1, 'square', 0.04, 0.045);
    }
  }

  public playAttack(pokemonId: string, mega: boolean): void {
    this.unlock();
    if (pokemonId === 'fire') {
      this.tone(mega ? 520 : 420, 120, 0.14, 'sawtooth', mega ? 0.1 : 0.07);
    } else if (pokemonId === 'water') {
      this.tone(mega ? 680 : 540, 210, 0.12, 'sine', mega ? 0.12 : 0.09);
      this.tone(920, 380, 0.08, 'triangle', 0.05, 0.02);
    } else if (pokemonId === 'grass') {
      this.tone(760, 1120, 0.09, 'triangle', 0.08);
      this.tone(1120, 560, 0.11, 'square', 0.03, 0.04);
    } else {
      // Crackling Thunderbolt zap!
      this.tone(1480, 320, 0.09, 'sawtooth', 0.08);
      this.tone(1980, 660, 0.07, 'square', 0.05, 0.03);
    }
  }

  /** Plays the authentic attack audio clip extracted from the user's Charmander animation video. */
  public playCharmanderAttack(): void {
    this.unlock();
    if (!this.tryPlayOverride('charmander_attack')) {
      this.playAttack('fire', false);
    }
  }

  /** Plays the authentic Flamethrower audio clip extracted from the user's Charmeleon animation video. */
  public playCharmeleonAttack(): void {
    this.unlock();
    if (!this.tryPlayOverride('charmeleon_attack')) {
      this.playAttack('fire', false);
    }
  }

  /** Plays the authentic Fire Spin audio clip extracted from the user's Charizard animation video. */
  public playCharizardAttack(): void {
    this.unlock();
    if (!this.tryPlayOverride('charizard_attack')) {
      this.playAttack('fire', false);
    }
  }

  /** Plays the authentic Dragon Claw audio clip extracted from the user's Mega Charizard X video. */
  public playMegaXAttack(): void {
    this.unlock();
    if (!this.tryPlayOverride('megax_attack')) {
      this.playAttack('fire', true);
    }
  }

  /** Plays the authentic Dragon Spirit audio clip extracted from the user's Mega Charizard Y video. */
  public playMegaYAttack(): void {
    this.unlock();
    if (!this.tryPlayOverride('megay_attack')) {
      this.playAttack('fire', true);
    }
  }

  /** Plays a custom attack audio clip extracted from the user's uploaded attack video. */
  public playCustomAttack(key: string, fallbackPokemonId: string, mega: boolean): void {
    this.unlock();
    if (!this.tryPlayOverride(`${key}_attack`)) {
      this.playAttack(fallbackPokemonId, mega);
    }
  }

  public playBossHit(): void {
    this.unlock();
    this.tone(180, 60, 0.18, 'sawtooth', 0.14, 0);
    this.tone(360, 90, 0.12, 'square', 0.08, 0.02);
  }

  public playBossDefeat(): void {
    this.unlock();
    const notes = [330, 392, 494, 587, 659, 784, 988, 1319];
    notes.forEach((n, i) => {
      this.tone(n, n * 0.98, 0.25, 'triangle', 0.13, i * 0.08);
      this.tone(n / 2, n / 2, 0.2, 'sawtooth', 0.06, i * 0.08);
    });
  }

  public playHurt(): void {
    this.unlock();
    this.tone(340, 140, 0.18, 'sawtooth', 0.11, 0);
    this.tone(220, 90, 0.24, 'square', 0.06, 0.07);
  }

  public playStageClear(): void {
    this.unlock();
    const notes = [523, 659, 784, 1047, 784, 1047];
    const times = [0, 0.1, 0.2, 0.3, 0.45, 0.56];
    notes.forEach((n, i) => {
      this.tone(n, n, i === notes.length - 1 ? 0.5 : 0.12, 'triangle', 0.14, times[i]);
      this.tone(n / 2, n / 2, 0.15, 'square', 0.04, times[i]);
    });
  }

  public playGameOver(): void {
    this.unlock();
    const notes = [392, 349, 330, 294, 262];
    notes.forEach((n, i) => {
      this.tone(n, n * 0.94, 0.24, 'triangle', 0.12, i * 0.16);
    });
  }

  public playOneUp(): void {
    this.unlock();
    const notes = [659, 784, 1319, 1047, 1175, 1568];
    notes.forEach((n, i) => this.tone(n, n, 0.1, 'square', 0.06, i * 0.06));
  }

  public playPipeWarp(): void {
    this.unlock();
    for (let i = 0; i < 3; i++) {
      this.tone(440 - i * 40, 140, 0.12, 'square', 0.065, i * 0.13);
      this.tone(220 - i * 20, 70, 0.12, 'triangle', 0.08, i * 0.13);
    }
  }

  public playBattleStart(): void {
    this.unlock();
    const notes = [196, 220, 262, 330, 392, 523];
    notes.forEach((n, i) => {
      this.tone(n, n * 0.99, 0.14, 'sawtooth', 0.065, i * 0.07);
      this.tone(n / 2, n / 2, 0.16, 'square', 0.04, i * 0.07);
    });
  }

  public playSuperEffective(): void {
    this.unlock();
    this.tone(784, 1047, 0.08, 'triangle', 0.12, 0);
    this.tone(1175, 1568, 0.16, 'triangle', 0.13, 0.065);
  }

  /**
   * Optional real audio file overrides (e.g. if user uploads authentic Pokémon cries to /public/assets/sounds/).
   * Example key format: 'charmander', 'charizard_mega_x', 'pikachu', 'mewtwo', 'rattata'.
   */
  private readonly audioOverrides: Partial<Record<string, string>> = {
    charmander_attack: '/assets/aistudio/charmander_attack.mp3',
    charmeleon_attack: '/assets/aistudio/charmeleon_attack.mp3',
    charizard_attack: '/assets/aistudio/charizard_attack.mp3',
    megax_attack: '/assets/aistudio/megax_attack.mp3',
    megay_attack: '/assets/aistudio/megay_attack.mp3',
    squirtle_attack: '/assets/aistudio/squirtle_attack.mp3',
    wartortle_attack: '/assets/aistudio/wartortle_attack.mp3',
    blastoise_attack: '/assets/aistudio/blastoise_attack.mp3',
    megablastoise_attack: '/assets/aistudio/megablastoise_attack.mp3',
    bulbasaur_attack: '/assets/aistudio/bulbasaur_attack.mp3',
    ivysaur_attack: '/assets/aistudio/ivysaur_attack.mp3',
    venusaur_attack: '/assets/aistudio/venusaur_attack.mp3',
    megavenusaur_attack: '/assets/aistudio/megavenusaur_attack.mp3',
    pichu_attack: '/assets/aistudio/pichu_attack.mp3',
    pikachu_attack: '/assets/aistudio/pikachu_attack.mp3',
    raichu_attack: '/assets/aistudio/raichu_attack.mp3',
    megaraichux_attack: '/assets/aistudio/megaraichux_attack.mp3',
    megaraichuy_attack: '/assets/aistudio/megaraichuy_attack.mp3',
    froakie_attack: '/assets/aistudio/froakie_attack.mp3',
    frogadier_attack: '/assets/aistudio/frogadier_attack.mp3',
    greninja_attack: '/assets/aistudio/greninja_attack.mp3',
    ashgreninja_attack: '/assets/aistudio/ashgreninja_attack.mp3',
    // Castle Boss attack audio extracted from uploaded MP4 videos
    boss_articuno_brave_bird: '/assets/aistudio/articuno_brave_bird.mp3',
    boss_articuno_gust: '/assets/aistudio/articuno_gust.mp3',
    boss_raikou_thunder_fang: '/assets/aistudio/raikou_thunder_fang.mp3',
    boss_raikou_zap_cannon: '/assets/aistudio/raikou_zap_cannon.mp3',
    boss_mewtwo_energy_ball: '/assets/aistudio/mewtwo_energy_ball.mp3',
    boss_megamewtwox_stone_edge: '/assets/aistudio/megamewtwox_stone_edge.mp3',
    boss_dragonite_brick_break: '/assets/aistudio/dragonite_brick_break.mp3',
    boss_megadragonite_draco_meteor: '/assets/aistudio/megadragonite_draco_meteor.mp3',
    boss_gyarados_crunch: '/assets/aistudio/gyarados_crunch.mp3',
    boss_megagyarados_hurricane: '/assets/aistudio/megagyarados_hurricane.mp3',
    boss_hooh_shadow_ball: '/assets/aistudio/hooh_shadow_ball.mp3',
    boss_hooh_flare_blitz: '/assets/aistudio/hooh_flare_blitz.mp3',
    boss_zygarde10_swift: '/assets/aistudio/zygarde10_swift.mp3',
    boss_zygarde50_extreme_speed: '/assets/aistudio/zygarde50_extreme_speed.mp3',
    boss_zygarde100_tri_attack: '/assets/aistudio/zygarde100_tri_attack.mp3',
    boss_arceus_acid_spray: '/assets/aistudio/arceus_acid_spray.mp3',
    boss_arceus_rock_tomb: '/assets/aistudio/arceus_rock_tomb.mp3',
    // Playable Pokémon cries
    fire_0: '/assets/aistudio/charmander-cry_742401d6.mp3',
    fire_1: '/assets/aistudio/charmeleon-cry_e0ad82ac.mp3',
    fire_2: '/assets/aistudio/charizard-cry_2bd87693.mp3',
    fire_mega_x: '/assets/aistudio/mega-charizard-x-cry_2bd87693.mp3',
    fire_mega_y: '/assets/aistudio/mega-charizard-y-cry_2bd87693.mp3',
    water_0: '/assets/aistudio/squirtle-cry_8cfd8860.mp3',
    water_1: '/assets/aistudio/wartortle-cry_c38c847e.mp3',
    water_2: '/assets/aistudio/blastoise-cry_935625f9.mp3',
    grass_0: '/assets/aistudio/bulbasaur-cry_410744f1.mp3',
    grass_1: '/assets/aistudio/ivysaur-cry_6f397bbc.mp3',
    grass_2: '/assets/aistudio/venusaur-cry_281be67b.mp3',
    grass_mega: '/assets/aistudio/mega-venusaur-cry_5dc8affd.mp3',
    electric_0: '/assets/aistudio/pichu-cry_8f2d0bb8.mp3',
    electric_1: '/assets/aistudio/pikachu-cry_5d7609ff.mp3',
    electric_2: '/assets/aistudio/raichu-cry_b9d7fe3c.mp3',
    electric_mega_x: '/assets/aistudio/mega-raichu-x-cry_9c0af516.mp3',
    electric_mega_y: '/assets/aistudio/mega-raichu-y-cry_851f2424.mp3',
  };
  private audioElements = new Map<string, HTMLAudioElement>();

  private tryPlayOverride(key: string): boolean {
    const url = this.audioOverrides[key];
    if (!url || this.muted || typeof window === 'undefined') return false;
    try {
      let el = this.audioElements.get(key);
      if (!el) {
        el = new Audio(url);
        el.volume = 0.65;
        this.audioElements.set(key, el);
      }
      el.currentTime = 0;
      el.play().catch(() => {});
      return true;
    } catch {
      return false;
    }
  }

  /** Plays a distinct cry for each playable Pokémon line, evolution stage, and Mega X/Y form. */
  public playPokemonCry(
    pokemonId: string,
    evoStage: number,
    isMega = false,
    megaVariant: 'X' | 'Y' = 'X'
  ): void {
    this.unlock();
    const overrideKey = isMega
      ? `${pokemonId}_mega_${megaVariant.toLowerCase()}`
      : `${pokemonId}_${evoStage}`;
    if (this.tryPlayOverride(overrideKey)) return;
    if (isMega && this.tryPlayOverride(`${pokemonId}_mega`)) return;

    if (pokemonId === 'fire') {
      // Charmander chirp -> Charmeleon growl -> Charizard dragon roar -> Mega roar
      if (isMega) {
        const base = megaVariant === 'Y' ? 210 : 155;
        this.tone(base * 1.4, base * 0.62, 0.42, 'sawtooth', 0.1, 0);
        this.tone(base * 0.85, base * 0.45, 0.48, 'square', 0.06, 0.02);
        this.tone(base * 2.2, base * 1.1, 0.25, 'triangle', 0.08, 0.06);
      } else if (evoStage === 2) {
        this.tone(240, 105, 0.34, 'sawtooth', 0.09, 0);
        this.tone(180, 88, 0.38, 'triangle', 0.1, 0.04);
      } else if (evoStage === 1) {
        this.tone(360, 220, 0.14, 'sawtooth', 0.075, 0);
        this.tone(290, 440, 0.14, 'triangle', 0.08, 0.09);
      } else {
        this.tone(540, 760, 0.11, 'triangle', 0.11, 0);
        this.tone(680, 510, 0.11, 'sine', 0.09, 0.08);
      }
    } else if (pokemonId === 'water') {
      // Squirtle bubbly chirp -> Wartortle hydro trill -> Blastoise cannon bellow -> Mega bellow
      if (isMega) {
        this.tone(150, 72, 0.44, 'sawtooth', 0.095, 0);
        this.tone(280, 110, 0.3, 'triangle', 0.1, 0.05);
        this.tone(110, 58, 0.46, 'sine', 0.14, 0.03);
      } else if (evoStage === 2) {
        this.tone(190, 90, 0.3, 'sawtooth', 0.08, 0);
        this.tone(320, 140, 0.22, 'sine', 0.11, 0.05);
      } else if (evoStage === 1) {
        this.tone(420, 600, 0.1, 'sine', 0.1, 0);
        this.tone(600, 340, 0.14, 'triangle', 0.09, 0.07);
      } else {
        this.tone(520, 790, 0.09, 'sine', 0.11, 0);
        this.tone(720, 880, 0.09, 'sine', 0.09, 0.065);
      }
    } else if (pokemonId === 'grass') {
      // Bulbasaur warm croak -> Ivysaur double call -> Venusaur booming rumble -> Mega rumble
      if (isMega) {
        this.tone(135, 78, 0.44, 'sawtooth', 0.09, 0);
        this.tone(205, 118, 0.36, 'triangle', 0.11, 0.04);
      } else if (evoStage === 2) {
        this.tone(165, 86, 0.32, 'triangle', 0.12, 0);
        this.tone(125, 72, 0.34, 'sawtooth', 0.06, 0.03);
      } else if (evoStage === 1) {
        this.tone(290, 390, 0.12, 'triangle', 0.1, 0);
        this.tone(240, 310, 0.13, 'sine', 0.1, 0.08);
      } else {
        this.tone(360, 480, 0.1, 'triangle', 0.1, 0);
        this.tone(440, 340, 0.11, 'sine', 0.1, 0.075);
      }
    } else if (pokemonId === 'electric') {
      // Pichu squeak -> Pikachu two-syllable "pi-ka!" -> Raichu crackling cry -> Mega volt shriek
      if (isMega) {
        const hi = megaVariant === 'Y' ? 1680 : 1420;
        this.tone(hi, 620, 0.16, 'sawtooth', 0.085, 0);
        this.tone(hi * 1.15, 980, 0.22, 'square', 0.045, 0.06);
        this.tone(920, 1520, 0.18, 'triangle', 0.09, 0.11);
      } else if (evoStage === 2) {
        this.tone(760, 1180, 0.12, 'sawtooth', 0.075, 0);
        this.tone(1060, 520, 0.18, 'square', 0.05, 0.08);
      } else if (evoStage === 1) {
        // Ascending playful two-note Pikachu chirp
        this.tone(860, 1120, 0.09, 'triangle', 0.11, 0);
        this.tone(1020, 1460, 0.13, 'sine', 0.12, 0.09);
      } else {
        this.tone(1180, 1660, 0.08, 'sine', 0.1, 0);
        this.tone(1320, 1520, 0.07, 'triangle', 0.07, 0.06);
      }
    } else if (pokemonId === 'greninja') {
      // Froakie bubble chirp -> Frogadier sharp dash -> Greninja ninja hiss -> Ash-Greninja Bond surge
      if (isMega) {
        this.tone(420, 1080, 0.16, 'sawtooth', 0.085, 0);
        this.tone(240, 120, 0.34, 'triangle', 0.11, 0.05);
        this.tone(920, 1480, 0.18, 'sine', 0.09, 0.12);
      } else if (evoStage === 2) {
        this.tone(360, 160, 0.24, 'sawtooth', 0.08, 0);
        this.tone(620, 260, 0.18, 'triangle', 0.09, 0.04);
      } else if (evoStage === 1) {
        this.tone(480, 820, 0.1, 'triangle', 0.1, 0);
        this.tone(720, 420, 0.12, 'sine', 0.09, 0.06);
      } else {
        this.tone(590, 940, 0.08, 'sine', 0.11, 0);
        this.tone(860, 1060, 0.07, 'sine', 0.08, 0.05);
      }
    }
  }

  /** Plays a short distinctive wild Pokémon cry when encountering or defeating enemies. */
  public playEnemyCry(kind: string): void {
    this.unlock();
    if (this.tryPlayOverride(kind)) return;
    switch (kind) {
      case 'rattata':
        this.tone(780, 1180, 0.07, 'square', 0.04, 0);
        this.tone(980, 620, 0.08, 'triangle', 0.06, 0.05);
        break;
      case 'zubat':
        this.tone(1520, 960, 0.09, 'sawtooth', 0.04, 0);
        this.tone(1280, 1840, 0.07, 'sine', 0.05, 0.05);
        break;
      case 'voltorb':
        this.tone(620, 260, 0.09, 'sawtooth', 0.055, 0);
        break;
      case 'geodude':
      case 'ferroseed':
        this.tone(180, 92, 0.11, 'triangle', 0.1, 0);
        break;
      case 'magikarp':
        this.tone(360, 580, 0.08, 'sine', 0.07, 0);
        this.tone(420, 220, 0.08, 'sine', 0.06, 0.05);
        break;
      default:
        this.tone(420, 240, 0.08, 'triangle', 0.06, 0);
        break;
    }
  }

  /** Plays a heavy signature roar for each of the 8 Castle Boss Pokémon. */
  public playBossCry(bossId: string): void {
    this.unlock();
    if (this.tryPlayOverride(bossId)) return;
    switch (bossId) {
      case 'onix':
        this.tone(110, 52, 0.52, 'sawtooth', 0.11, 0);
        this.tone(165, 74, 0.45, 'triangle', 0.1, 0.05);
        break;
      case 'gyarados':
        this.tone(240, 92, 0.48, 'sawtooth', 0.12, 0);
        this.tone(390, 140, 0.36, 'square', 0.055, 0.04);
        break;
      case 'golem':
        this.tone(135, 60, 0.4, 'square', 0.08, 0);
        this.tone(95, 48, 0.46, 'triangle', 0.13, 0.06);
        break;
      case 'nidoking':
        this.tone(195, 86, 0.44, 'sawtooth', 0.11, 0);
        this.tone(140, 68, 0.44, 'square', 0.06, 0.05);
        break;
      case 'dragonite':
        this.tone(290, 440, 0.18, 'triangle', 0.12, 0);
        this.tone(440, 220, 0.36, 'sawtooth', 0.09, 0.14);
        break;
      case 'tyranitar':
        this.tone(125, 46, 0.56, 'sawtooth', 0.13, 0);
        this.tone(185, 68, 0.42, 'square', 0.06, 0.08);
        break;
      case 'raikou':
        this.tone(420, 880, 0.16, 'sawtooth', 0.08, 0);
        this.tone(680, 240, 0.28, 'square', 0.05, 0.08);
        break;
      case 'articuno':
        this.tone(920, 1480, 0.2, 'sine', 0.1, 0);
        this.tone(1280, 620, 0.32, 'triangle', 0.09, 0.09);
        break;
      case 'hooh':
        this.tone(660, 1180, 0.2, 'triangle', 0.11, 0);
        this.tone(880, 460, 0.34, 'sawtooth', 0.07, 0.08);
        break;
      case 'zygarde':
        this.tone(180, 92, 0.35, 'sawtooth', 0.1, 0);
        this.tone(260, 140, 0.32, 'square', 0.055, 0.06);
        break;
      case 'arceus':
        this.tone(440, 880, 0.22, 'sine', 0.12, 0);
        this.tone(660, 1320, 0.28, 'triangle', 0.1, 0.08);
        this.tone(330, 660, 0.42, 'sine', 0.09, 0.18);
        break;
      case 'metagross':
        this.tone(310, 155, 0.28, 'square', 0.065, 0);
        this.tone(620, 240, 0.34, 'sawtooth', 0.07, 0.05);
        break;
      default:
        // Mewtwo eerie resonant psychic pulse
        this.tone(520, 1040, 0.22, 'sine', 0.11, 0);
        this.tone(780, 260, 0.42, 'triangle', 0.1, 0.14);
        this.tone(260, 520, 0.32, 'sine', 0.08, 0.22);
        break;
    }
  }

  /** Plays the extracted real MP3 SFX for a boss signature attack, falling back to synth attack audio. */
  public playBossAttack(moveKey: string, isPhase2 = false): void {
    this.unlock();
    if (this.tryPlayOverride(`boss_${moveKey}`)) return;
    this.playAttack('fire', isPhase2);
  }

  public startMusic(theme: string): void {
    this.currentTheme = theme;
    this.isPlayingMusic = true;
    if (typeof window === 'undefined') return;
    if (!this.bgm) {
      this.bgm = new Audio(this.bgmUrl);
      this.bgm.loop = true;
      this.bgm.preload = 'auto';
      this.bgm.volume = 0.28;
    }
    if (this.muted) {
      this.bgm.pause();
      return;
    }
    if (this.bgm.paused) {
      this.bgm.play().catch(() => {});
    }
  }

  public stopMusic(): void {
    this.isPlayingMusic = false;
    if (this.bgm) {
      this.bgm.pause();
    }
  }
}

export const sound = new SoundEngine();
