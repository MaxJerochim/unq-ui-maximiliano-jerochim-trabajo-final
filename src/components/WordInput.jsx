import './WordInput.css'

function WordInput({ currentWord, setCurrentWord, onSubmit }) {

  function handleSubmit(e) {
    e.preventDefault();
    onSubmit();
  }

  return (
    <form className="wordForm" onSubmit={handleSubmit}>
      <input
        className="wordInput"
        type="text"
        placeholder="Ingresá una palabra..."
        value={currentWord}
        onChange={(e) => setCurrentWord(e.target.value)}
      />

      <button className="wordButton" type="submit">
        Enviar
      </button>
    </form>
  );
}

export default WordInput;