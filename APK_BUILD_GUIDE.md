# 📱 GitHub Üzerinden Android APK Oluşturma Rehberi

Bu proje **Capacitor 8** altyapısıyla hazır olarak yapılandırılmıştır. GitHub'a yüklediğinizde otomatik olarak APK oluşturmak için adımlar ve çözümler aşağıdadır.

---

## 🚀 1. Otomatik Yöntem: GitHub Actions (En Kolay)

Projenize `.github/workflows/build-apk.yml` dosyası eklenmiştir.

1. Projeyi GitHub reponuza yükleyin (`git push`).
2. GitHub reponuzda **Actions** sekmesine gidin.
3. Soldaki menüden **"Build and Release Android APK"** seçin.
4. **"Run workflow"** butonuna basın (veya her yeni kod gönderdiğinizde otomatik çalışır).
5. İşlem bittiğinde:
   - **Artifacts** bölümünden `Erisilebilir-Lobi-Debug-APK.zip` dosyasını indirin.
   - ZIP içindeki `app-debug.apk` dosyasını telefonunuza yükleyip oynayabilirsiniz!

---

## 🛠️ 2. GitHub'da Sık Yapılan Hatalar ve Çözümleri

### ❌ Hata 1: "Permission denied: ./gradlew"
**Neden:** `gradlew` dosyasının çalıştırma yetkisi git üzerinde kaybolmuştur.  
**Çözüm:** GitHub Actions dosyamıza `chmod +x android/gradlew` adımı eklendi. Kendi bilgisayarınızda yapmak isterseniz:
```bash
git update-index --chmod=+x android/gradlew
git commit -m "Fix gradlew execution permission"
git push
```

### ❌ Hata 2: "webDir / dist directory not found"
**Neden:** Vite web projesi derlenmeden (`npm run build`) önce Android derlenmeye çalışılmıştır.  
**Çözüm:** GitHub Actions iş akışında önce `npm ci`, ardından `npm run build`, sonra `npx cap sync android` adımları sıralı çalışır.

### ❌ Hata 3: Java Sürüm Uyumsuzluğu
**Neden:** Gradle 8.14 ve Capacitor 8 için Java 21 veya Java 17 gereklidir.  
**Çözüm:** GitHub Actions dosyasında `Java 21 (Zulu)` olarak ayarlanmıştır.

---

## 💻 3. Kendi Bilgisayarınızda (Lokal) APK Alma

1. Web projesini derleyin:
   ```bash
   npm install
   npm run build:android
   ```
2. Android klasöründe APK oluşturun:
   - **Windows:**
     ```cmd
     cd android
     gradlew.bat assembleDebug
     ```
   - **Mac / Linux:**
     ```bash
     cd android
     chmod +x gradlew
     ./gradlew assembleDebug
     ```
3. Oluşan APK dosyanız şurada yer alır:
   `android/app/build/outputs/apk/debug/app-debug.apk`
