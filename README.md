# Paintball Bomb Timer (PWA)

Aplicație web pentru arena de paintball – mod **Plant/Defuse** inspirat din CS:GO.

## Cum se folosește
1. Deschide `index.html` în browser (Chrome/Edge/Safari).
2. Apasă **Plant** (roșu) → pornește cronometrul de 2 minute + anunț „Bomb has been planted” + tic-tac pe fiecare secundă.
3. Apasă **Defuse** (verde) înainte să expire timpul → se oprește cronometrul + „Bomb has been defused”.
4. Dacă timpul ajunge la 0 → sunet de **explozie**.

## Instalare ca aplicație (PWA)
- Pe Android/Chrome: la prima deschidere, apare buton **„Instalează aplicația”**. Apasă-l și confirmă.
- După instalare, aplicația se poate deschide din ecranul principal, full-screen, offline (activează sunetele o dată online pentru a fi în cache).

## Sunete
- Liniile vocale (plant/defuse) sunt încărcate din surse publice:
  - *Bomb Has Been Planted* (MP3) – SoundFXCenter
  - *Bomb Has Been Defused* (MP3) – SoundFXCenter
- Tic-tac și explozie sunt **generate local** prin WebAudio API (fără fișiere audio).
- Pentru uz fără internet, poți descărca fișierele MP3 și să le pui local în `assets/` și să actualizezi URL-urile din `app.js` (cheile `AUDIO_URLS`).

## Observații
- iOS poate cere o **acțiune de utilizator** înainte de redarea audio: prima apăsare pe **Plant** activează contextul audio.
- Vibrațiile folosesc `navigator.vibrate` (doar pe dispozitive care suportă).

Succes & Have fun! 🔴💥🟢
