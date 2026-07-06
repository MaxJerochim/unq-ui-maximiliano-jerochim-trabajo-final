import { useState, useEffect } from 'react'
import './App.css'
import WordInput from './components/WordInput'
import { validateWord } from './services/wordApi'

function App() {
  const [currentWord, setCurrentWord] = useState("");
  const [words, setWords] = useState([]);
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(15);
  const [message, setMessage] = useState("");
  const [gameOver, setGameOver] = useState(false);
  const [started, setStarted] = useState(false);
  const [showGameOver, setShowGameOver] = useState(false);
  const [modalTitle, setModalTitle] = useState("💀 Fin de la partida");

  // TIMER
  useEffect(() => {
    if (!started || gameOver) return;

    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          setGameOver(true);
          setModalTitle("💀 Fin de la partida");
          setMessage("Se acabó el tiempo");
          setShowGameOver(true);
          return 0;
        }

        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [started, gameOver]);

  // VALIDACIONES
  async function handleSubmitWord() {
    if (gameOver) {
      setModalTitle("⚠ Ya ha finalizado la partida");
      setMessage("La partida terminó. Presione 'Jugar de nuevo' para comenzar otra.");
      setShowGameOver(true);
      return;
    }

    if (!currentWord.trim()) return;

    const newWord = currentWord.toLowerCase().trim();

    // iniciar juego
    if (!started) setStarted(true);

    // repetida
    if (words.includes(newWord)) {
      setGameOver(true);
      setModalTitle("💀 Fin de la partida");
      setShowGameOver(true);
      setMessage("Ingreso palabra repetida");
      setCurrentWord("");
      return;
    }

    // encadenamiento
    if (words.length > 0) {
      const lastWord = words[words.length - 1];
      const lastLetter = lastWord[lastWord.length - 1];

      if (newWord[0] !== lastLetter) {
        setGameOver(true);
        setModalTitle("💀 Fin de la partida");
        setShowGameOver(true);
        setMessage("Palabra no fue encadenada");
        setCurrentWord("");
        return;
      }
    }

    // api, existe palabra o no
    try {
      const data = await validateWord(newWord);

      if (!data.exists) {
        setGameOver(true);
        setModalTitle("💀 Fin de la partida");
        setShowGameOver(true);
        setMessage("No existe la palabra que ingreso");
        setCurrentWord("");
        return;
      }

      // válido
      setWords((prev) => [...prev, newWord]);
      setScore((prev) => prev + newWord.length);
      setCurrentWord("");
      setTimeLeft(15);

    } catch (error) {
      setGameOver(true);
      setModalTitle("💀 Fin de la partida");
      setMessage("Error al validar la palabra");
      setShowGameOver(true);
    }
  }

  function restartGame() {
    setCurrentWord("");
    setWords([]);
    setScore(0);
    setTimeLeft(15);
    setMessage("");
    setGameOver(false);
    setStarted(false);
    setShowGameOver(false);
    setModalTitle("💀 Fin de la partida");
  }

  return (
    <main className="app">
      <h1 className="title">Palabras Encadenadas</h1>

      <div className={gameOver && showGameOver ? "blur" : ""}>
        <section className="card">
          <h2>Puntaje</h2>
          <p>{score}</p>
        </section>

        <section className="card">
          <h2>Tiempo</h2>
          <p>{timeLeft}</p>
        </section>

        <section className="card">
          <WordInput
            currentWord={currentWord}
            setCurrentWord={setCurrentWord}
            onSubmit={handleSubmitWord}
          />
        </section>

        <section className="card">
          <h2>Palabras</h2>

          <ul className="list">
            {words.map((word, index) => (
              <li className="listItem" key={index}>
                {word}
              </li>
            ))}
          </ul>

          {gameOver && (
            <button
              className="playAgainButton"
              onClick={restartGame}
            >
              Jugar de nuevo
            </button>
          )}
        </section>
      </div>

      {showGameOver && (
        <div className="gameOverOverlay">
          <div className="gameOverBox">
            <button
              className="closeButton"
              onClick={() => setShowGameOver(false)}
            >
              ✕
            </button>

            <h2>{modalTitle}</h2>
            <p>{message}</p>
            <p>Puntaje final: {score}</p>
            <p>Palabras: {words.length}</p>

            <button
              className="restartButton"
              onClick={restartGame}
            >
              Jugar de nuevo
            </button>
          </div>
        </div>
      )}
    </main>
  );
}

export default App;