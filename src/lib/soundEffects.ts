// Web Audio API Sound Generator for Accessible Gaming
class SoundEngine {
  private ctx: AudioContext | null = null;
  public enabled: boolean = true;
  public volume: number = 0.8;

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
      gain.connect(ctx.destination);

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
}

export const soundEffects = new SoundEngine();
