// Web Audio API Sound Generator for Accessible Gaming
class SoundEngine {
  private ctx: AudioContext | null = null;
  public enabled: boolean = true;
  public volume: number = 0.8;

  constructor() {
    try {
      const savedEnabled = localStorage.getItem('bulu_sfx_enabled');
      if (savedEnabled !== null) {
        this.enabled = savedEnabled !== 'false';
      }
      const savedVolume = localStorage.getItem('bulu_sfx_volume');
      if (savedVolume !== null) {
        const parsed = parseFloat(savedVolume);
        if (!isNaN(parsed)) this.volume = Math.max(0, Math.min(1, parsed));
      }
    } catch (e) {}
  }

  public setEnabled(val: boolean) {
    this.enabled = val;
    try {
      localStorage.setItem('bulu_sfx_enabled', val ? 'true' : 'false');
    } catch (e) {}
  }

  public getEnabled(): boolean {
    return this.enabled;
  }

  public setVolume(vol: number) {
    this.volume = Math.max(0, Math.min(1, vol));
    try {
      localStorage.setItem('bulu_sfx_volume', this.volume.toString());
    } catch (e) {}
  }

  public getVolume(): number {
    return this.volume;
  }

  private getContext(): AudioContext | null {
    if (!this.enabled) return null;
    if (!this.ctx) {
      const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
      if (AudioContextClass) {
        this.ctx = new AudioContextClass();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
    return this.ctx;
  }

  public unlock() {
    this.getContext();
  }

  // Generic tone generator
  public playTone(freq: number, type: OscillatorType = 'sine', duration: number = 0.15, vol: number = 0.5) {
    this.playPannedTone(freq, type, duration, vol, 0);
  }

  // General UI Click / Tap Sound (Crisp, snappy and accessible for menu & room creation)
  public playUiClick() {
    if (!this.enabled) return;
    try {
      // Try playing custom audio if loaded or fallback to high-fidelity synthesized mechanical pop
      const customAudio = new Audio('/sounds/click.mp3');
      customAudio.volume = Math.max(0, Math.min(1, 0.6 * this.volume));
      customAudio.play().catch(() => {
        // Synthesized tactile UI click: quick dual-frequency transient tap
        this.playTone(880, 'triangle', 0.035, 0.35);
        setTimeout(() => this.playTone(1320, 'sine', 0.025, 0.25), 15);
      });
    } catch (e) {
      this.playTone(880, 'triangle', 0.035, 0.35);
    }
  }

  // Button interaction sound
  public playButtonClick() {
    this.playUiClick();
  }

  // Message Sent chime (delightful ascending two-tone)
  public playMessageSent() {
    if (!this.enabled) return;
    try {
      this.playTone(523.25, 'sine', 0.08, 0.35);
      setTimeout(() => this.playTone(783.99, 'sine', 0.12, 0.4), 60);
    } catch (e) {
      this.playTone(600, 'sine', 0.1, 0.3);
    }
  }

  // Message Received chime (warm, gentle three-tone chime)
  public playMessageReceived() {
    if (!this.enabled) return;
    try {
      this.playTone(659.25, 'triangle', 0.09, 0.4);
      setTimeout(() => this.playTone(880.00, 'triangle', 0.09, 0.45), 70);
      setTimeout(() => this.playTone(1046.50, 'sine', 0.15, 0.4), 140);
    } catch (e) {
      this.playTone(800, 'sine', 0.12, 0.4);
    }
  }

  // Panned tone generator with spatial stereo audio for screen reader orientation
  public playPannedTone(freq: number, type: OscillatorType = 'sine', duration: number = 0.15, vol: number = 0.5, pan: number = 0) {
    const ctx = this.getContext();
    if (!ctx) return;
    try {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      
      osc.type = type;
      osc.frequency.setValueAtTime(freq, ctx.currentTime);

      gain.gain.setValueAtTime(vol * this.volume, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);

      osc.connect(gain);

      if (typeof ctx.createStereoPanner === 'function') {
        const panner = ctx.createStereoPanner();
        panner.pan.setValueAtTime(Math.max(-1, Math.min(1, pan)), ctx.currentTime);
        gain.connect(panner);
        panner.connect(ctx.destination);
      } else {
        gain.connect(ctx.destination);
      }

      osc.start();
      osc.stop(ctx.currentTime + duration);
    } catch (e) {
      console.warn('Audio tone error', e);
    }
  }

  // Tombala: Number drawn sound (pleasant chime pop)
  public playNumberDrawn() {
    const ctx = this.getContext();
    if (!ctx) return;
    try {
      const now = ctx.currentTime;
      // Dual resonant ping
      [587.33, 880, 1174.66].forEach((f, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(f, now + i * 0.05);
        gain.gain.setValueAtTime(0.3 * this.volume, now + i * 0.05);
        gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.05 + 0.35);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + i * 0.05);
        osc.stop(now + i * 0.05 + 0.35);
      });
    } catch (e) {}
  }

  // Tombala: Mark stone (satisfying wood pop)
  public playMarkNumber() {
    const ctx = this.getContext();
    if (!ctx) return;
    try {
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(440, now);
      osc.frequency.exponentialRampToValueAtTime(880, now + 0.08);
      gain.gain.setValueAtTime(0.4 * this.volume, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.08);
    } catch (e) {}
  }

  // Tombala: 1st or 2nd Çinko celebration chime
  public playCinko() {
    const ctx = this.getContext();
    if (!ctx) return;
    try {
      const notes = [523.25, 659.25, 783.99, 1046.50]; // C5, E5, G5, C6
      notes.forEach((freq, index) => {
        setTimeout(() => {
          this.playTone(freq, 'triangle', 0.4, 0.4);
        }, index * 100);
      });
    } catch (e) {}
  }

  // Tombala: Full Tombala Victory Fanfare!
  public playTombala() {
    const ctx = this.getContext();
    if (!ctx) return;
    try {
      const notes = [523.25, 659.25, 783.99, 1046.50, 1318.51, 1567.98];
      notes.forEach((freq, index) => {
        setTimeout(() => {
          this.playTone(freq, 'sine', 0.6, 0.5);
        }, index * 90);
      });
    } catch (e) {}
  }

  // Battleship: Cannon shot
  public playCannon() {
    this.playTone(150, 'sawtooth', 0.25, 0.6);
  }

  // Battleship: Hit explosion
  public playHit() {
    const ctx = this.getContext();
    if (!ctx) return;
    try {
      // Noise burst for explosion
      const bufferSize = ctx.sampleRate * 0.3;
      const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const output = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        output[i] = Math.random() * 2 - 1;
      }
      const whiteNoise = ctx.createBufferSource();
      whiteNoise.buffer = buffer;

      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(800, ctx.currentTime);
      filter.frequency.exponentialRampToValueAtTime(50, ctx.currentTime + 0.3);

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.7 * this.volume, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.3);

      whiteNoise.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);

      whiteNoise.start();
    } catch (e) {}
  }

  // Battleship: Miss splash
  public playMiss() {
    const ctx = this.getContext();
    if (!ctx) return;
    try {
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(300, now);
      osc.frequency.exponentialRampToValueAtTime(120, now + 0.25);
      gain.gain.setValueAtTime(0.3 * this.volume, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.25);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.25);
    } catch (e) {}
  }

  // Battleship: Ship Sunk Horn + Boom
  public playShipSunk() {
    this.playHit();
    setTimeout(() => {
      this.playTone(220, 'sawtooth', 0.7, 0.6);
      this.playTone(180, 'sawtooth', 0.9, 0.6);
    }, 150);
  }

  // Turn announcement chime
  public playTurnChime() {
    this.playTone(659.25, 'sine', 0.15, 0.35);
    setTimeout(() => {
      this.playTone(880, 'sine', 0.25, 0.4);
    }, 100);
  }

  // Room user join chime
  public playJoin() {
    this.playTone(523.25, 'sine', 0.12, 0.35);
    setTimeout(() => {
      this.playTone(783.99, 'sine', 0.2, 0.35);
    }, 90);
  }

  // Room user leave sound
  public playLeave() {
    this.playTone(587.33, 'sine', 0.12, 0.3);
    setTimeout(() => {
      this.playTone(392.00, 'sine', 0.18, 0.3);
    }, 90);
  }

  // Katil Kim: Night sound (mysterious dark drone)
  public playNightSound() {
    const ctx = this.getContext();
    if (!ctx) return;
    try {
      this.playTone(110, 'sine', 1.0, 0.4);
      this.playTone(130.81, 'triangle', 0.8, 0.3);
    } catch (e) {}
  }

  // Katil Kim: Day bell
  public playDaySound() {
    const ctx = this.getContext();
    if (!ctx) return;
    try {
      this.playTone(523.25, 'triangle', 0.8, 0.4);
      setTimeout(() => this.playTone(659.25, 'triangle', 0.8, 0.4), 150);
    } catch (e) {}
  }

  // Sesli Pist: Acceleration
  public playAccelerate() {
    const ctx = this.getContext();
    if (!ctx) return;
    try {
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(150, now);
      osc.frequency.exponentialRampToValueAtTime(450, now + 0.3);
      gain.gain.setValueAtTime(0.3 * this.volume, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.3);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.3);
    } catch (e) {}
  }

  // Sesli Pist: Crash
  public playCrash() {
    this.playHit();
  }

  // Sesli Pist: Repair
  public playRepair() {
    this.playTone(440, 'square', 0.1, 0.3);
    setTimeout(() => this.playTone(554.37, 'square', 0.1, 0.3), 100);
    setTimeout(() => this.playTone(659.25, 'square', 0.2, 0.3), 200);
  }

  // Sesli Pist: Turn / Maneuver
  public playTurn() {
    this.playTone(330, 'triangle', 0.15, 0.4);
    setTimeout(() => this.playTone(493.88, 'triangle', 0.2, 0.4), 80);
  }

  // Sesli Pist: Oil
  public playOil() {
    this.playTone(280, 'sine', 0.2, 0.4);
    setTimeout(() => this.playTone(180, 'sine', 0.25, 0.4), 100);
  }

  // Sesli Pist: Shield
  public playShield() {
    this.playTone(880, 'sine', 0.3, 0.4);
    setTimeout(() => this.playTone(1174.66, 'sine', 0.4, 0.4), 100);
  }

  // Voice Chat: Mic Unmuted / On (ascending alert)
  public playMicOn() {
    this.playTone(587.33, 'sine', 0.08, 0.35); // D5
    setTimeout(() => this.playTone(880, 'sine', 0.12, 0.4), 60); // A5
  }

  // Voice Chat: Mic Muted / Off (descending alert)
  public playMicOff() {
    this.playTone(880, 'sine', 0.08, 0.35); // A5
    setTimeout(() => this.playTone(523.25, 'sine', 0.12, 0.4), 60); // C5
  }

  // Voice Chat: Deafen On (deeper mute)
  public playDeafenOn() {
    this.playTone(440, 'triangle', 0.1, 0.4);
    setTimeout(() => this.playTone(293.66, 'triangle', 0.15, 0.4), 70);
  }

  // Voice Chat: Deafen Off (sound restored)
  public playDeafenOff() {
    this.playTone(293.66, 'triangle', 0.1, 0.4);
    setTimeout(() => this.playTone(440, 'triangle', 0.15, 0.4), 70);
  }

  // Voice Chat: Channel Connected
  public playVoiceConnected() {
    this.playTone(440, 'sine', 0.1, 0.3);
    setTimeout(() => this.playTone(554.37, 'sine', 0.1, 0.3), 80);
    setTimeout(() => this.playTone(659.25, 'sine', 0.18, 0.35), 160);
  }

  // Voice Chat: Channel Disconnected
  public playVoiceDisconnected() {
    this.playTone(659.25, 'sine', 0.1, 0.3);
    setTimeout(() => this.playTone(440, 'sine', 0.15, 0.3), 90);
  }

  // 21 / Blackjack: Card Deal (crisp card swish)
  public playCardDeal() {
    this.playTone(520, 'sine', 0.04, 0.25);
    setTimeout(() => this.playTone(780, 'triangle', 0.05, 0.2), 30);
  }

  // 21 / Blackjack: Card Flip
  public playCardFlip() {
    this.playTone(400, 'sine', 0.05, 0.25);
    setTimeout(() => this.playTone(600, 'sine', 0.07, 0.3), 40);
  }

  // 21 / Blackjack: Chip Bet (chip clink)
  public playChipBet() {
    this.playTone(1200, 'triangle', 0.04, 0.3);
    setTimeout(() => this.playTone(1500, 'triangle', 0.05, 0.25), 40);
  }

  // 21 / Blackjack: 21 / Blackjack Victory Fanfare!
  public playBlackjack() {
    const notes = [523.25, 659.25, 783.99, 1046.50, 1318.51];
    notes.forEach((freq, idx) => {
      setTimeout(() => {
        this.playTone(freq, 'triangle', 0.3, 0.45);
      }, idx * 75);
    });
  }

  // 21 / Blackjack: Round Win
  public playWinRound() {
    this.playTone(587.33, 'triangle', 0.15, 0.35); // D5
    setTimeout(() => this.playTone(739.99, 'triangle', 0.15, 0.35), 100); // F#5
    setTimeout(() => this.playTone(880.00, 'triangle', 0.3, 0.4), 200); // A5
  }

  // 21 / Blackjack: Bust (over 21)
  public playBust() {
    this.playTone(330, 'sawtooth', 0.2, 0.35);
    setTimeout(() => this.playTone(220, 'sawtooth', 0.35, 0.4), 120);
  }

  // 21 / Blackjack: Push / Berabere
  public playPushRound() {
    this.playTone(440, 'sine', 0.2, 0.3);
    setTimeout(() => this.playTone(440, 'sine', 0.2, 0.3), 150);
  }

  // Kingdom Battle: Sword Slash / Attack
  public playSwordAttack() {
    const ctx = this.getContext();
    if (!ctx) return;
    try {
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(320, now);
      osc.frequency.exponentialRampToValueAtTime(110, now + 0.18);
      gain.gain.setValueAtTime(0.4 * this.volume, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.18);
    } catch (e) {}
  }

  // Kingdom Battle: Shield / Castle Wall Defense
  public playShieldBlock() {
    this.playTone(180, 'square', 0.15, 0.4);
    setTimeout(() => this.playTone(240, 'triangle', 0.2, 0.3), 50);
  }

  // Kingdom Battle: Gold / Coin purchase
  public playCoinBuy() {
    this.playTone(987.77, 'sine', 0.08, 0.35); // B5
    setTimeout(() => this.playTone(1318.51, 'sine', 0.15, 0.4), 60); // E6
  }

  // Kingdom Battle: Spell Cast / Magic
  public playMagicCast() {
    const notes = [587.33, 739.99, 880.00, 1174.66];
    notes.forEach((f, idx) => {
      setTimeout(() => {
        this.playTone(f, 'sine', 0.18, 0.3);
      }, idx * 50);
    });
  }

  // Kingdom Battle: Building destroyed
  public playBuildingCollapse() {
    this.playTone(120, 'sawtooth', 0.3, 0.5);
    setTimeout(() => this.playTone(80, 'sawtooth', 0.4, 0.4), 100);
  }

  // Kingdom Battle: Victory Fanfare
  public playKingdomVictory() {
    const notes = [440, 554.37, 659.25, 880, 1108.73];
    notes.forEach((freq, idx) => {
      setTimeout(() => {
        this.playTone(freq, 'triangle', 0.35, 0.45);
      }, idx * 100);
    });
  }

  // --- BEREKETLI CIFTLIK (FARM) AUDIO SYNTHESIS ---
  // Rooster morning call / season change
  public playRoosterCrow() {
    const notes = [440, 587.33, 659.25, 880];
    notes.forEach((f, i) => {
      setTimeout(() => {
        this.playTone(f, 'sawtooth', 0.18, 0.25);
      }, i * 70);
    });
  }

  // Plant seed (earth dig / seed drop)
  public playPlantSeed() {
    this.playTone(280, 'sine', 0.08, 0.4);
    setTimeout(() => this.playTone(360, 'triangle', 0.12, 0.35), 60);
  }

  // Water crops (water splash / sprinkle)
  public playWaterCrop() {
    [600, 800, 950, 700].forEach((f, i) => {
      setTimeout(() => {
        this.playTone(f, 'sine', 0.06, 0.25);
      }, i * 40);
    });
  }

  // Fertilize crop (sparkly growth chime)
  public playFertilize() {
    [523.25, 659.25, 783.99, 1046.50].forEach((f, i) => {
      setTimeout(() => {
        this.playTone(f, 'triangle', 0.15, 0.3);
      }, i * 45);
    });
  }

  // Harvest scythe / sickle slice + pop
  public playHarvest() {
    this.playTone(400, 'sawtooth', 0.1, 0.35);
    setTimeout(() => this.playTone(880, 'sine', 0.15, 0.45), 70);
    setTimeout(() => this.playTone(1174.66, 'triangle', 0.2, 0.4), 140);
  }

  // Animal sound: Chicken cluck
  public playChickenCluck() {
    this.playTone(600, 'square', 0.06, 0.2);
    setTimeout(() => this.playTone(650, 'square', 0.08, 0.25), 80);
    setTimeout(() => this.playTone(550, 'square', 0.1, 0.2), 160);
  }

  // Animal sound: Sheep baa
  public playSheepBaa() {
    this.playTone(320, 'triangle', 0.25, 0.35);
    setTimeout(() => this.playTone(300, 'triangle', 0.3, 0.3), 120);
  }

  // Animal sound: Cow moo
  public playCowMoo() {
    this.playTone(160, 'sawtooth', 0.35, 0.35);
    setTimeout(() => this.playTone(140, 'sine', 0.4, 0.4), 180);
  }

  // Farm Dog bark (protection)
  public playDogBark() {
    this.playTone(260, 'sawtooth', 0.1, 0.4);
    setTimeout(() => this.playTone(220, 'sawtooth', 0.14, 0.35), 90);
  }

  // Farm market sell / heavy gold cash
  public playMarketCash() {
    [783.99, 987.77, 1174.66, 1567.98].forEach((f, i) => {
      setTimeout(() => {
        this.playTone(f, 'sine', 0.12, 0.35);
      }, i * 50);
    });
  }

  // Error / Warning Buzzer for validation and wrong password
  public playBuzzer() {
    this.playTone(180, 'sawtooth', 0.18, 0.5);
    setTimeout(() => {
      this.playTone(140, 'sawtooth', 0.25, 0.5);
    }, 120);
  }

  // Success chime
  public playSuccess() {
    this.playTone(523.25, 'sine', 0.12, 0.4);
    setTimeout(() => this.playTone(659.25, 'sine', 0.12, 0.4), 80);
    setTimeout(() => this.playTone(783.99, 'sine', 0.25, 0.45), 160);
  }

  // Level up / New Account registered celebration fanfare
  public playLevelUp() {
    const notes = [440, 554.37, 659.25, 880, 1108.73];
    notes.forEach((freq, i) => {
      setTimeout(() => {
        this.playTone(freq, 'triangle', 0.2, 0.4);
      }, i * 80);
    });
  }

  // --- MEMORY GAME AUDIO SYNTHESIS ---

  // Memory card flip sound (crisp wooden/card paper click with subtle frequency shift per card)
  public playMemoryCardFlip(cardIndex: number = 0) {
    const baseFreq = 480 + (cardIndex % 12) * 25;
    this.playTone(baseFreq, 'sine', 0.08, 0.35);
    setTimeout(() => {
      this.playTone(baseFreq * 1.5, 'triangle', 0.06, 0.25);
    }, 30);
  }

  // Memory Match Success! (Rising pleasant major harmonic arpeggio + combo bonus)
  public playMemoryMatchSuccess(comboCount: number = 1) {
    const baseNotes = [523.25, 659.25, 783.99, 1046.50]; // C5, E5, G5, C6
    if (comboCount > 1) {
      baseNotes.push(1318.51, 1567.98); // E6, G6 for combos!
    }
    baseNotes.forEach((freq, i) => {
      setTimeout(() => {
        this.playTone(freq, 'triangle', 0.25, 0.45);
      }, i * 65);
    });
  }

  // Memory Mismatch (Gentle soft descending double tone, non-punishing)
  public playMemoryMismatch() {
    this.playTone(340, 'sine', 0.14, 0.3);
    setTimeout(() => {
      this.playTone(260, 'sine', 0.18, 0.25);
    }, 110);
  }

  // Special Card Bonus (Star / Extra Turn)
  public playSpecialCardBonus() {
    const sparkleNotes = [880, 1108.73, 1318.51, 1760, 2093];
    sparkleNotes.forEach((f, idx) => {
      setTimeout(() => {
        this.playTone(f, 'sine', 0.15, 0.4);
      }, idx * 45);
    });
  }

  // Realistic, rich synthesized item & instrument sounds for memory cards
  public playMemoryItemSound(soundType: string, pitch: number = 440) {
    const ctx = this.getContext();
    if (!ctx) return;

    try {
      const now = ctx.currentTime;
      switch (soundType) {
        // --- 1. MUSICAL INSTRUMENTS & SOUNDS ---
        case 'piano': {
          // Concert Grand Piano: Multi-harmonic struck string with warm natural decay
          const harmonics = [1, 2, 3, 4.02];
          const gains = [0.45, 0.25, 0.12, 0.05];
          harmonics.forEach((h, i) => {
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            osc.type = i === 0 ? 'triangle' : 'sine';
            osc.frequency.setValueAtTime(pitch * h, now);
            gain.gain.setValueAtTime(gains[i] * this.volume, now);
            gain.gain.exponentialRampToValueAtTime(0.0001, now + (0.7 / (i + 1)));
            osc.connect(gain);
            gain.connect(ctx.destination);
            osc.start(now);
            osc.stop(now + 0.8);
          });
          break;
        }

        case 'guitar': {
          // Plucked Acoustic Guitar: Strummed arpeggiated 4-string chord with body resonance
          const chord = [pitch, pitch * 1.2599, pitch * 1.4983, pitch * 2];
          chord.forEach((freq, idx) => {
            const delay = idx * 0.035;
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            const filter = ctx.createBiquadFilter();
            filter.type = 'lowpass';
            filter.frequency.setValueAtTime(3200, now + delay);
            filter.frequency.exponentialRampToValueAtTime(800, now + delay + 0.5);

            osc.type = 'sawtooth';
            osc.frequency.setValueAtTime(freq, now + delay);
            gain.gain.setValueAtTime(0.35 * this.volume, now + delay);
            gain.gain.exponentialRampToValueAtTime(0.001, now + delay + 0.65);

            osc.connect(filter);
            filter.connect(gain);
            gain.connect(ctx.destination);
            osc.start(now + delay);
            osc.stop(now + delay + 0.7);
          });
          break;
        }

        case 'drums':
        case 'drum':
        case 'trampet':
        case 'snare':
        case 'bateri':
        case 'percussion': {
          // Davul & Trampet (Drum Kit & Snare Groove): Punchy Kick + Crisp Trampet Snare + Hi-Hat Sizzle
          // 1. Kick Drum (Bas Vuruşu - 0ms)
          const kickOsc = ctx.createOscillator();
          const kickGain = ctx.createGain();
          kickOsc.frequency.setValueAtTime(170, now);
          kickOsc.frequency.exponentialRampToValueAtTime(42, now + 0.14);
          kickGain.gain.setValueAtTime(0.85 * this.volume, now);
          kickGain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
          kickOsc.connect(kickGain);
          kickGain.connect(ctx.destination);
          kickOsc.start(now);
          kickOsc.stop(now + 0.18);

          // 2. Trampet / Snare Wire Crack (at 90ms with sample-accurate Web Audio timing)
          const snareStart = now + 0.09;
          // Snare Tone Body
          const snareOsc = ctx.createOscillator();
          const snareGain = ctx.createGain();
          snareOsc.type = 'triangle';
          snareOsc.frequency.setValueAtTime(230, snareStart);
          snareOsc.frequency.exponentialRampToValueAtTime(120, snareStart + 0.1);
          snareGain.gain.setValueAtTime(0.55 * this.volume, snareStart);
          snareGain.gain.exponentialRampToValueAtTime(0.001, snareStart + 0.15);
          snareOsc.connect(snareGain);
          snareGain.connect(ctx.destination);
          snareOsc.start(snareStart);
          snareOsc.stop(snareStart + 0.16);

          // Snare Noise Sizzle & Wire Snap
          try {
            const bufferSize = Math.floor(ctx.sampleRate * 0.18);
            const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
            const output = noiseBuffer.getChannelData(0);
            for (let i = 0; i < bufferSize; i++) {
              output[i] = Math.random() * 2 - 1;
            }
            const noise = ctx.createBufferSource();
            noise.buffer = noiseBuffer;

            const noiseFilter = ctx.createBiquadFilter();
            noiseFilter.type = 'highpass';
            noiseFilter.frequency.setValueAtTime(1200, snareStart);

            const noiseGain = ctx.createGain();
            noiseGain.gain.setValueAtTime(0.7 * this.volume, snareStart);
            noiseGain.gain.exponentialRampToValueAtTime(0.001, snareStart + 0.14);

            noise.connect(noiseFilter);
            noiseFilter.connect(noiseGain);
            noiseGain.connect(ctx.destination);
            noise.start(snareStart);
            noise.stop(snareStart + 0.16);
          } catch (e) {}

          // 3. Crisp Hi-Hat tap (at 210ms)
          const hatStart = now + 0.21;
          const hatOsc = ctx.createOscillator();
          const hatGain = ctx.createGain();
          hatOsc.type = 'square';
          hatOsc.frequency.setValueAtTime(3600, hatStart);
          hatGain.gain.setValueAtTime(0.25 * this.volume, hatStart);
          hatGain.gain.exponentialRampToValueAtTime(0.001, hatStart + 0.05);
          hatOsc.connect(hatGain);
          hatGain.connect(ctx.destination);
          hatOsc.start(hatStart);
          hatOsc.stop(hatStart + 0.06);
          break;
        }

        case 'violin': {
          // Keman (Violin): Warm bowed string with gentle attack swell and expressive 5.5Hz vibrato
          const osc = ctx.createOscillator();
          const vibrato = ctx.createOscillator();
          const vibratoGain = ctx.createGain();
          const gain = ctx.createGain();
          const filter = ctx.createBiquadFilter();

          filter.type = 'lowpass';
          filter.frequency.setValueAtTime(2600, now);

          vibrato.frequency.setValueAtTime(5.5, now);
          vibratoGain.gain.setValueAtTime(pitch * 0.025, now);
          vibrato.connect(osc.frequency);

          osc.type = 'sawtooth';
          osc.frequency.setValueAtTime(pitch, now);

          gain.gain.setValueAtTime(0.01, now);
          gain.gain.linearRampToValueAtTime(0.4 * this.volume, now + 0.1);
          gain.gain.exponentialRampToValueAtTime(0.001, now + 0.65);

          osc.connect(filter);
          filter.connect(gain);
          gain.connect(ctx.destination);

          vibrato.start(now);
          osc.start(now);
          osc.stop(now + 0.7);
          vibrato.stop(now + 0.7);
          break;
        }

        case 'flute': {
          // Flüt: Airy harmonic woodwind with singing overtone
          [pitch, pitch * 2].forEach((f, idx) => {
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            osc.type = idx === 0 ? 'sine' : 'triangle';
            osc.frequency.setValueAtTime(f, now);
            gain.gain.setValueAtTime((idx === 0 ? 0.45 : 0.15) * this.volume, now);
            gain.gain.linearRampToValueAtTime((idx === 0 ? 0.5 : 0.18) * this.volume, now + 0.08);
            gain.gain.exponentialRampToValueAtTime(0.001, now + 0.55);
            osc.connect(gain);
            gain.connect(ctx.destination);
            osc.start(now);
            osc.stop(now + 0.6);
          });
          break;
        }

        case 'trumpet':
        case 'trompet':
        case 'horn':
        case 'brass': {
          // Trompet (Brilliant Brass Fanfare): 3-Stage Brass Flourish (Root -> Third -> Fifth Fanfare!)
          const fanfare = [
            { f: pitch, t: 0, d: 0.14 },
            { f: pitch * 1.2599, t: 0.11, d: 0.14 },
            { f: pitch * 1.4983, t: 0.22, d: 0.35 }
          ];

          fanfare.forEach(note => {
            const noteStart = now + note.t;
            const osc = ctx.createOscillator();
            const osc2 = ctx.createOscillator();
            const gain = ctx.createGain();
            const filter = ctx.createBiquadFilter();

            filter.type = 'lowpass';
            filter.frequency.setValueAtTime(1800, noteStart);
            filter.frequency.linearRampToValueAtTime(4500, noteStart + 0.04);
            filter.frequency.exponentialRampToValueAtTime(2000, noteStart + note.d);

            osc.type = 'sawtooth';
            osc.frequency.setValueAtTime(note.f, noteStart);
            osc2.type = 'square';
            osc2.frequency.setValueAtTime(note.f * 1.002, noteStart);

            gain.gain.setValueAtTime(0.01, noteStart);
            gain.gain.linearRampToValueAtTime(0.42 * this.volume, noteStart + 0.02);
            gain.gain.exponentialRampToValueAtTime(0.001, noteStart + note.d);

            osc.connect(filter);
            osc2.connect(filter);
            filter.connect(gain);
            gain.connect(ctx.destination);

            osc.start(noteStart);
            osc2.start(noteStart);
            osc.stop(noteStart + note.d + 0.05);
            osc2.stop(noteStart + note.d + 0.05);
          });
          break;
        }

        case 'bell': {
          // Altın Çan (Cathedral Bell): Inharmonic crystal partials with long resonance
          const bellRatios = [1.0, 2.0, 2.76, 5.4];
          const bellGains = [0.5, 0.3, 0.2, 0.1];
          bellRatios.forEach((r, i) => {
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            osc.type = 'sine';
            osc.frequency.setValueAtTime(pitch * r, now);
            gain.gain.setValueAtTime(bellGains[i] * this.volume, now);
            gain.gain.exponentialRampToValueAtTime(0.0001, now + (0.9 / (i + 1)));
            osc.connect(gain);
            gain.connect(ctx.destination);
            osc.start(now);
            osc.stop(now + 1.0);
          });
          break;
        }

        case 'sax': {
          // Saksafon (Jazz Saxophone): Characteristic pitch scoop up + rich reed overtone buzz
          const osc = ctx.createOscillator();
          const osc2 = ctx.createOscillator();
          const gain = ctx.createGain();
          const filter = ctx.createBiquadFilter();

          filter.type = 'lowpass';
          filter.frequency.setValueAtTime(2200, now);

          // Scoop up from a semitone below
          osc.type = 'sawtooth';
          osc.frequency.setValueAtTime(pitch * 0.94, now);
          osc.frequency.exponentialRampToValueAtTime(pitch, now + 0.08);

          osc2.type = 'square';
          osc2.frequency.setValueAtTime(pitch * 0.94, now);
          osc2.frequency.exponentialRampToValueAtTime(pitch * 1.004, now + 0.08);

          gain.gain.setValueAtTime(0.05, now);
          gain.gain.linearRampToValueAtTime(0.4 * this.volume, now + 0.07);
          gain.gain.exponentialRampToValueAtTime(0.001, now + 0.65);

          osc.connect(filter);
          osc2.connect(filter);
          filter.connect(gain);
          gain.connect(ctx.destination);

          osc.start(now);
          osc2.start(now);
          osc.stop(now + 0.7);
          osc2.stop(now + 0.7);
          break;
        }

        case 'harp': {
          // Arp: Cascading 4-note celestial arpeggio glissando
          const arpNotes = [pitch, pitch * 1.25, pitch * 1.5, pitch * 2];
          arpNotes.forEach((f, i) => {
            setTimeout(() => {
              this.playTone(f, 'sine', 0.5, 0.35);
              this.playTone(f * 2, 'triangle', 0.3, 0.15);
            }, i * 70);
          });
          break;
        }

        case 'xylophone': {
          // Ksilofon (Marimba/Xylophone): Crisp wooden bar strike + quick bright fundamental
          const osc = ctx.createOscillator();
          const oscOvertone = ctx.createOscillator();
          const gain = ctx.createGain();

          osc.type = 'triangle';
          osc.frequency.setValueAtTime(pitch, now);
          oscOvertone.type = 'sine';
          oscOvertone.frequency.setValueAtTime(pitch * 3, now);

          gain.gain.setValueAtTime(0.6 * this.volume, now);
          gain.gain.exponentialRampToValueAtTime(0.001, now + 0.28);

          osc.connect(gain);
          oscOvertone.connect(gain);
          gain.connect(ctx.destination);

          osc.start(now);
          oscOvertone.start(now);
          osc.stop(now + 0.3);
          oscOvertone.stop(now + 0.3);
          break;
        }

        case 'accordion': {
          // Akordeon: French musette double-reed detuned tremolo
          const osc1 = ctx.createOscillator();
          const osc2 = ctx.createOscillator();
          const gain = ctx.createGain();

          osc1.type = 'sawtooth';
          osc1.frequency.setValueAtTime(pitch - 2.5, now);
          osc2.type = 'sawtooth';
          osc2.frequency.setValueAtTime(pitch + 2.5, now);

          gain.gain.setValueAtTime(0.02, now);
          gain.gain.linearRampToValueAtTime(0.35 * this.volume, now + 0.08);
          gain.gain.exponentialRampToValueAtTime(0.001, now + 0.65);

          osc1.connect(gain);
          osc2.connect(gain);
          gain.connect(ctx.destination);

          osc1.start(now);
          osc2.start(now);
          osc1.stop(now + 0.7);
          osc2.stop(now + 0.7);
          break;
        }

        case 'synth': {
          // Elektronik Org / Synthesizer: Analog polyphonic sweep
          const osc1 = ctx.createOscillator();
          const osc2 = ctx.createOscillator();
          const filter = ctx.createBiquadFilter();
          const gain = ctx.createGain();

          filter.type = 'lowpass';
          filter.Q.value = 4;
          filter.frequency.setValueAtTime(400, now);
          filter.frequency.exponentialRampToValueAtTime(3200, now + 0.15);
          filter.frequency.exponentialRampToValueAtTime(600, now + 0.6);

          osc1.type = 'sawtooth';
          osc1.frequency.setValueAtTime(pitch, now);
          osc2.type = 'sawtooth';
          osc2.frequency.setValueAtTime(pitch * 1.008, now);

          gain.gain.setValueAtTime(0.4 * this.volume, now);
          gain.gain.exponentialRampToValueAtTime(0.001, now + 0.65);

          osc1.connect(filter);
          osc2.connect(filter);
          filter.connect(gain);
          gain.connect(ctx.destination);

          osc1.start(now);
          osc2.start(now);
          osc1.stop(now + 0.7);
          osc2.stop(now + 0.7);
          break;
        }

        // --- 2. ANIMALS THEME SOUNDS ---
        case 'lion': {
          // Low resonant growl + mighty roar
          this.playTone(130, 'sawtooth', 0.45, 0.6);
          setTimeout(() => this.playTone(95, 'sawtooth', 0.5, 0.5), 100);
          break;
        }

        case 'bird': {
          // Melodic 3-part chirping warble
          this.playTone(1400, 'sine', 0.08, 0.35);
          setTimeout(() => this.playTone(2100, 'sine', 0.1, 0.4), 70);
          setTimeout(() => this.playTone(1750, 'sine', 0.12, 0.35), 150);
          break;
        }

        case 'cat': {
          // Cute expressive kitten meow
          this.playTone(560, 'triangle', 0.16, 0.35);
          setTimeout(() => this.playTone(820, 'sine', 0.22, 0.35), 110);
          setTimeout(() => this.playTone(480, 'sine', 0.22, 0.25), 240);
          break;
        }

        case 'dog': {
          this.playDogBark();
          break;
        }

        case 'wolf': {
          // Eerie nocturnal howl glide
          this.playTone(260, 'sine', 0.2, 0.3);
          setTimeout(() => this.playTone(460, 'sine', 0.45, 0.45), 120);
          setTimeout(() => this.playTone(340, 'sine', 0.35, 0.3), 420);
          break;
        }

        case 'elephant': {
          // Trumpeting call
          this.playTone(280, 'sawtooth', 0.2, 0.4);
          setTimeout(() => this.playTone(560, 'sawtooth', 0.4, 0.5), 90);
          break;
        }

        case 'cow': {
          // Low gentle moo
          this.playTone(140, 'triangle', 0.5, 0.4);
          setTimeout(() => this.playTone(120, 'triangle', 0.4, 0.35), 200);
          break;
        }

        case 'frog': {
          // Double raspy croak
          this.playTone(220, 'sawtooth', 0.1, 0.35);
          setTimeout(() => this.playTone(180, 'sawtooth', 0.14, 0.4), 90);
          break;
        }

        case 'monkey': {
          // Playful chatter bursts
          [700, 950, 750, 1100].forEach((f, i) => {
            setTimeout(() => this.playTone(f, 'sine', 0.06, 0.35), i * 65);
          });
          break;
        }

        case 'horse': {
          // Gallop click + whinny
          this.playTone(320, 'triangle', 0.08, 0.4);
          setTimeout(() => this.playTone(480, 'sawtooth', 0.25, 0.4), 70);
          setTimeout(() => this.playTone(620, 'sawtooth', 0.3, 0.35), 160);
          break;
        }

        case 'dolphin': {
          // High sonar click train + whistle
          [1400, 1800, 2400].forEach((f, i) => {
            setTimeout(() => this.playTone(f, 'sine', 0.08, 0.35), i * 50);
          });
          break;
        }

        case 'owl': {
          // Nighttime hoot "Hoo... Hoo"
          this.playTone(320, 'sine', 0.25, 0.4);
          setTimeout(() => this.playTone(280, 'sine', 0.35, 0.35), 240);
          break;
        }

        // --- 3. VEHICLES & SPACE SOUNDS ---
        case 'rocket': {
          this.playHit();
          this.playTone(90, 'sawtooth', 0.5, 0.6);
          break;
        }

        case 'ship': {
          // Deep dual acoustic foghorn
          this.playTone(120, 'sawtooth', 0.4, 0.5);
          this.playTone(160, 'sawtooth', 0.4, 0.45);
          break;
        }

        case 'train': {
          // Train two-tone horn chime
          this.playTone(440, 'triangle', 0.3, 0.45);
          this.playTone(554.37, 'triangle', 0.3, 0.4);
          setTimeout(() => {
            this.playTone(440, 'triangle', 0.25, 0.4);
            this.playTone(554.37, 'triangle', 0.25, 0.35);
          }, 200);
          break;
        }

        case 'helicopter': {
          // Rotor chop pulse
          [140, 110, 140, 110].forEach((f, i) => {
            setTimeout(() => this.playTone(f, 'square', 0.08, 0.4), i * 75);
          });
          break;
        }

        case 'car':
        case 'motorcycle': {
          // Engine rev + horn
          this.playTone(200, 'sawtooth', 0.18, 0.45);
          setTimeout(() => this.playTone(360, 'sawtooth', 0.28, 0.4), 80);
          break;
        }

        case 'plane': {
          // Jet turbine spool
          this.playTone(240, 'sine', 0.2, 0.35);
          setTimeout(() => this.playTone(580, 'sine', 0.35, 0.4), 90);
          break;
        }

        case 'bike': {
          // Double bicycle bell "Ding-Ding"
          this.playTone(1864.66, 'sine', 0.18, 0.45);
          setTimeout(() => this.playTone(2349.32, 'sine', 0.22, 0.45), 110);
          break;
        }

        case 'submarine': {
          // Deep sonar echo ping
          this.playTone(740, 'sine', 0.5, 0.55);
          setTimeout(() => this.playTone(740, 'sine', 0.3, 0.2), 220);
          break;
        }

        case 'ambulance': {
          // Emergency two-tone siren
          this.playTone(660, 'sawtooth', 0.2, 0.4);
          setTimeout(() => this.playTone(880, 'sawtooth', 0.25, 0.4), 160);
          break;
        }

        case 'robot': {
          // Retro R2D2 telemetry bleeps
          [880, 1320, 990, 1760].forEach((f, i) => {
            setTimeout(() => this.playTone(f, 'sine', 0.06, 0.35), i * 45);
          });
          break;
        }

        case 'satellite': {
          // Space telemetry beacon
          this.playTone(1480, 'sine', 0.12, 0.4);
          setTimeout(() => this.playTone(1760, 'sine', 0.15, 0.35), 90);
          break;
        }

        // --- 4. NATURE & MAGIC THEME SOUNDS ---
        case 'lightning': {
          this.playHit();
          this.playTone(110, 'sawtooth', 0.5, 0.6);
          break;
        }

        case 'sun': {
          // Warm golden shimmer chord
          [523.25, 659.25, 783.99, 1046.50].forEach((f, i) => {
            setTimeout(() => this.playTone(f, 'sine', 0.35, 0.35), i * 50);
          });
          break;
        }

        case 'moon': {
          this.playTone(440, 'sine', 0.5, 0.4);
          this.playTone(659.25, 'sine', 0.4, 0.3);
          break;
        }

        case 'crystal': {
          this.playTone(1318.51, 'sine', 0.6, 0.45);
          setTimeout(() => this.playTone(2637.02, 'sine', 0.4, 0.3), 50);
          break;
        }

        case 'fire': {
          this.playHit();
          this.playTone(220, 'triangle', 0.3, 0.4);
          break;
        }

        case 'water': {
          // Crisp water drops
          [620, 1150, 880].forEach((f, i) => {
            setTimeout(() => this.playTone(f, 'sine', 0.08, 0.35), i * 70);
          });
          break;
        }

        case 'star': {
          [1046.50, 1318.51, 1567.98, 2093.00].forEach((f, i) => {
            setTimeout(() => this.playTone(f, 'sine', 0.14, 0.35), i * 40);
          });
          break;
        }

        case 'wand': {
          // Magic fairy spell sparkle
          [800, 1100, 1450, 1900, 2400].forEach((f, i) => {
            setTimeout(() => this.playTone(f, 'triangle', 0.12, 0.35), i * 35);
          });
          break;
        }

        case 'wind': {
          this.playTone(320, 'sine', 0.45, 0.4);
          setTimeout(() => this.playTone(380, 'sine', 0.35, 0.3), 100);
          break;
        }

        case 'rainbow': {
          [523.25, 587.33, 659.25, 783.99, 880, 1046.50].forEach((f, i) => {
            setTimeout(() => this.playTone(f, 'sine', 0.25, 0.35), i * 40);
          });
          break;
        }

        case 'volcano': {
          this.playHit();
          this.playTone(95, 'sawtooth', 0.6, 0.6);
          break;
        }

        case 'tree': {
          this.playTone(480, 'triangle', 0.25, 0.4);
          setTimeout(() => this.playTone(640, 'sine', 0.3, 0.3), 80);
          break;
        }

        default:
          this.playTone(pitch || 440, 'triangle', 0.3, 0.4);
          break;
      }
    } catch (e) {}
  }

  // Simon / Sound Sequence Mode Pads with Theme Palettes & Spatial Stereo Panning
  public playSequencePad(padIndex: number, palette: string = 'piano', totalPads: number = 4) {
    const ctx = this.getContext();
    if (!ctx) return;

    // Calculate stereo pan based on pad position for spatial headphone localization
    const panPositions4 = [-0.8, -0.25, 0.25, 0.8];
    const panPositions6 = [-0.85, -0.5, -0.15, 0.15, 0.5, 0.85];
    const pan = (totalPads === 6 ? panPositions6 : panPositions4)[padIndex] ?? 0;

    try {
      const now = ctx.currentTime;

      if (palette === 'drums') {
        // Percussion Drum Kit
        switch (padIndex) {
          case 0: {
            // Kick drum (Bas Davul): punchy sub bass sweep + transient click
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            osc.frequency.setValueAtTime(170, now);
            osc.frequency.exponentialRampToValueAtTime(42, now + 0.14);
            gain.gain.setValueAtTime(0.9 * this.volume, now);
            gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
            osc.connect(gain);
            this.connectWithPan(gain, pan);
            osc.start(now);
            osc.stop(now + 0.18);
            break;
          }
          case 1: {
            // Snare (Trampet): Crisp acoustic snare body pop + snappy high-frequency snare wire sizzle
            // 1. Snare Shell Tone
            const snareOsc = ctx.createOscillator();
            const snareGain = ctx.createGain();
            snareOsc.type = 'triangle';
            snareOsc.frequency.setValueAtTime(230, now);
            snareOsc.frequency.exponentialRampToValueAtTime(130, now + 0.09);
            snareGain.gain.setValueAtTime(0.6 * this.volume, now);
            snareGain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
            snareOsc.connect(snareGain);
            this.connectWithPan(snareGain, pan);
            snareOsc.start(now);
            snareOsc.stop(now + 0.15);

            // 2. Snare Wire Noise Snap
            try {
              const bufferSize = Math.floor(ctx.sampleRate * 0.15);
              const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
              const output = noiseBuffer.getChannelData(0);
              for (let i = 0; i < bufferSize; i++) {
                output[i] = Math.random() * 2 - 1;
              }
              const noise = ctx.createBufferSource();
              noise.buffer = noiseBuffer;

              const noiseFilter = ctx.createBiquadFilter();
              noiseFilter.type = 'highpass';
              noiseFilter.frequency.setValueAtTime(1400, now);

              const noiseGain = ctx.createGain();
              noiseGain.gain.setValueAtTime(0.75 * this.volume, now);
              noiseGain.gain.exponentialRampToValueAtTime(0.001, now + 0.13);

              noise.connect(noiseFilter);
              noiseFilter.connect(noiseGain);
              this.connectWithPan(noiseGain, pan);
              noise.start(now);
              noise.stop(now + 0.15);
            } catch (e) {}
            break;
          }
          case 2: {
            // Closed Hi-Hat: crisp metallic chirp + high frequency snap
            const hatOsc = ctx.createOscillator();
            const hatGain = ctx.createGain();
            hatOsc.type = 'square';
            hatOsc.frequency.setValueAtTime(3800, now);
            hatGain.gain.setValueAtTime(0.35 * this.volume, now);
            hatGain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);
            hatOsc.connect(hatGain);
            this.connectWithPan(hatGain, pan);
            hatOsc.start(now);
            hatOsc.stop(now + 0.06);

            try {
              const bSize = Math.floor(ctx.sampleRate * 0.06);
              const nBuffer = ctx.createBuffer(1, bSize, ctx.sampleRate);
              const out = nBuffer.getChannelData(0);
              for (let i = 0; i < bSize; i++) {
                out[i] = Math.random() * 2 - 1;
              }
              const nSrc = ctx.createBufferSource();
              nSrc.buffer = nBuffer;
              const nFilter = ctx.createBiquadFilter();
              nFilter.type = 'highpass';
              nFilter.frequency.value = 5000;
              const nGain = ctx.createGain();
              nGain.gain.setValueAtTime(0.4 * this.volume, now);
              nGain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);
              nSrc.connect(nFilter);
              nFilter.connect(nGain);
              this.connectWithPan(nGain, pan);
              nSrc.start(now);
              nSrc.stop(now + 0.06);
            } catch (e) {}
            break;
          }
          case 3: {
            // Low Tom: resonant deep drum
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            osc.type = 'triangle';
            osc.frequency.setValueAtTime(220, now);
            osc.frequency.exponentialRampToValueAtTime(85, now + 0.2);
            gain.gain.setValueAtTime(0.7 * this.volume, now);
            gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
            osc.connect(gain);
            this.connectWithPan(gain, pan);
            osc.start(now);
            osc.stop(now + 0.25);
            break;
          }
          case 4: {
            // Handclap: triple acoustic clap burst
            [0, 0.015, 0.03].forEach((delay) => {
              const clapTime = now + delay;
              try {
                const bSize = Math.floor(ctx.sampleRate * 0.08);
                const nBuffer = ctx.createBuffer(1, bSize, ctx.sampleRate);
                const out = nBuffer.getChannelData(0);
                for (let i = 0; i < bSize; i++) {
                  out[i] = Math.random() * 2 - 1;
                }
                const nSrc = ctx.createBufferSource();
                nSrc.buffer = nBuffer;
                const nFilter = ctx.createBiquadFilter();
                nFilter.type = 'bandpass';
                nFilter.frequency.value = 1200;
                const nGain = ctx.createGain();
                nGain.gain.setValueAtTime(0.55 * this.volume, clapTime);
                nGain.gain.exponentialRampToValueAtTime(0.001, clapTime + 0.07);
                nSrc.connect(nFilter);
                nFilter.connect(nGain);
                this.connectWithPan(nGain, pan);
                nSrc.start(clapTime);
                nSrc.stop(clapTime + 0.08);
              } catch (e) {}
            });
            break;
          }
          case 5: {
            // Open Cymbal Crash: rich metallic shimmer
            try {
              const bSize = Math.floor(ctx.sampleRate * 0.5);
              const nBuffer = ctx.createBuffer(1, bSize, ctx.sampleRate);
              const out = nBuffer.getChannelData(0);
              for (let i = 0; i < bSize; i++) {
                out[i] = Math.random() * 2 - 1;
              }
              const nSrc = ctx.createBufferSource();
              nSrc.buffer = nBuffer;
              const nFilter = ctx.createBiquadFilter();
              nFilter.type = 'highpass';
              nFilter.frequency.value = 3500;
              const nGain = ctx.createGain();
              nGain.gain.setValueAtTime(0.6 * this.volume, now);
              nGain.gain.exponentialRampToValueAtTime(0.001, now + 0.48);
              nSrc.connect(nFilter);
              nFilter.connect(nGain);
              this.connectWithPan(nGain, pan);
              nSrc.start(now);
              nSrc.stop(now + 0.5);
            } catch (e) {}
            this.playPannedTone(1800, 'sine', 0.45, 0.25, pan);
            break;
          }
          default:
            this.playPannedTone(300, 'triangle', 0.2, 0.5, pan);
            break;
        }
      } else if (palette === 'retro_arcade') {
        // 8-Bit Retro Arcade
        switch (padIndex) {
          case 0: {
            // 8-Bit Jump (sweep up)
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            osc.type = 'square';
            osc.frequency.setValueAtTime(220, now);
            osc.frequency.exponentialRampToValueAtTime(660, now + 0.16);
            gain.gain.setValueAtTime(0.35 * this.volume, now);
            gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
            osc.connect(gain);
            this.connectWithPan(gain, pan);
            osc.start(now);
            osc.stop(now + 0.2);
            break;
          }
          case 1: {
            // 8-Bit Laser Zap (sweep down)
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            osc.type = 'sawtooth';
            osc.frequency.setValueAtTime(880, now);
            osc.frequency.exponentialRampToValueAtTime(160, now + 0.14);
            gain.gain.setValueAtTime(0.4 * this.volume, now);
            gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
            osc.connect(gain);
            this.connectWithPan(gain, pan);
            osc.start(now);
            osc.stop(now + 0.18);
            break;
          }
          case 2: {
            // 8-Bit Coin Chime
            this.playPannedTone(987.77, 'square', 0.08, 0.3, pan);
            setTimeout(() => this.playPannedTone(1318.51, 'square', 0.22, 0.4, pan), 80);
            break;
          }
          case 3: {
            // 8-Bit Power-Up Arpeggio
            [330, 440, 550, 660].forEach((f, i) => {
              setTimeout(() => this.playPannedTone(f, 'square', 0.08, 0.35, pan), i * 40);
            });
            break;
          }
          case 4: {
            // 8-Bit Warp Zap
            [600, 400, 700, 300].forEach((f, i) => {
              setTimeout(() => this.playPannedTone(f, 'sawtooth', 0.06, 0.35, pan), i * 35);
            });
            break;
          }
          case 5: {
            // 8-Bit 1-Up Fanfare
            [523.25, 659.25, 783.99, 1046.50].forEach((f, i) => {
              setTimeout(() => this.playPannedTone(f, 'square', 0.09, 0.35, pan), i * 45);
            });
            break;
          }
          default:
            this.playPannedTone(440, 'square', 0.2, 0.4, pan);
            break;
        }
      } else if (palette === 'nature_chimes') {
        // Nature & Ambient Chimes
        switch (padIndex) {
          case 0: {
            // Water Drop
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            osc.type = 'sine';
            osc.frequency.setValueAtTime(450, now);
            osc.frequency.exponentialRampToValueAtTime(950, now + 0.12);
            gain.gain.setValueAtTime(0.5 * this.volume, now);
            gain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
            osc.connect(gain);
            this.connectWithPan(gain, pan);
            osc.start(now);
            osc.stop(now + 0.16);
            break;
          }
          case 1: {
            // Wind Chime (harmonic sparkle)
            this.playPannedTone(880, 'sine', 0.45, 0.35, pan);
            setTimeout(() => this.playPannedTone(1320, 'triangle', 0.35, 0.25, pan), 40);
            setTimeout(() => this.playPannedTone(1760, 'sine', 0.3, 0.2, pan), 90);
            break;
          }
          case 2: {
            // Crystal Glass Ping
            this.playPannedTone(1046.50, 'sine', 0.55, 0.45, pan);
            setTimeout(() => this.playPannedTone(2093.00, 'sine', 0.4, 0.25, pan), 30);
            break;
          }
          case 3: {
            // Resonant Wood Block
            this.playPannedTone(680, 'triangle', 0.1, 0.5, pan);
            setTimeout(() => this.playPannedTone(920, 'sine', 0.06, 0.3, pan), 20);
            break;
          }
          case 4: {
            // Bird Call
            this.playPannedTone(1400, 'sine', 0.08, 0.35, pan);
            setTimeout(() => this.playPannedTone(1900, 'sine', 0.12, 0.4, pan), 60);
            break;
          }
          case 5: {
            // Soft Thunder / Rain Gong
            this.playPannedTone(110, 'triangle', 0.5, 0.55, pan);
            this.playPannedTone(75, 'sawtooth', 0.6, 0.45, pan);
            break;
          }
          default:
            this.playPannedTone(520, 'sine', 0.3, 0.4, pan);
            break;
        }
      } else {
        // Default Classic Piano / Melody Scale: Do, Re, Mi, Fa, Sol, Tiz Do
        const pianoScale = [261.63, 293.66, 329.63, 349.23, 392.00, 523.25];
        const freq = pianoScale[padIndex % pianoScale.length] || 440;
        // Warm rich dual harmonic piano
        this.playPannedTone(freq, 'triangle', 0.38, 0.5, pan);
        setTimeout(() => this.playPannedTone(freq * 2, 'sine', 0.25, 0.2, pan), 20);
      }
    } catch (e) {
      console.warn('Sequence pad audio error', e);
    }
  }

  private connectWithPan(source: AudioNode, pan: number) {
    const ctx = this.getContext();
    if (!ctx) return;
    if (typeof ctx.createStereoPanner === 'function') {
      const panner = ctx.createStereoPanner();
      panner.pan.setValueAtTime(Math.max(-1, Math.min(1, pan)), ctx.currentTime);
      source.connect(panner);
      panner.connect(ctx.destination);
    } else {
      source.connect(ctx.destination);
    }
  }

  // Sound sequence level up / round completed
  public playSequenceLevelUp() {
    [523.25, 659.25, 783.99, 1046.50].forEach((f, idx) => {
      setTimeout(() => {
        this.playTone(f, 'sine', 0.18, 0.4);
      }, idx * 60);
    });
  }

  // Sound sequence mistake fail sound
  public playSequenceFail() {
    this.playBuzzer();
  }
}

export const soundEffects = new SoundEngine();
