// A bell sound, made in the browser (no sound file needed).
// Browsers only allow sound after a press on the page, so `soundOn` is false until then.
export function useDing() {
  const soundOn = ref(false);
  let audio: AudioContext | undefined;

  const unlock = async () => {
    if (audio?.state !== "running") await audio?.resume().catch(() => {});
  };

  function ding() {
    if (audio?.state !== "running") return;
    // two notes, "ding-dong", that fade out like a bell
    [[1175, 0], [880, 0.22]].forEach(([pitch, delay]) => {
      const start = audio!.currentTime + delay!;
      const note = audio!.createOscillator();
      const volume = audio!.createGain();
      note.frequency.value = pitch!;
      volume.gain.setValueAtTime(0.0001, start);
      volume.gain.exponentialRampToValueAtTime(0.5, start + 0.01);
      volume.gain.exponentialRampToValueAtTime(0.0001, start + 1.2);
      note.connect(volume).connect(audio!.destination);
      note.start(start);
      note.stop(start + 1.25);
    });
  }

  onMounted(() => {
    audio = new AudioContext();
    soundOn.value = audio.state === "running";
    audio.onstatechange = () => (soundOn.value = audio?.state === "running");
    window.addEventListener("click", unlock); // any press on the page turns the sound on
  });
  onUnmounted(() => {
    window.removeEventListener("click", unlock);
    audio?.close();
  });

  // for the "turn on sound" button: also plays the bell, so you can hear that it works
  async function turnOn() {
    await unlock();
    ding();
  }

  return { soundOn, ding, turnOn };
}
