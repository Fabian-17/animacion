import React, { useState } from "react";
import IntroScene3D from "./components/IntroScene3D";

function App() {
  const [entered, setEntered] = useState(false);
  return (
    <>
      {!entered ? (
        <IntroScene3D onEnter={() => setEntered(true)} />
      ) : (
        <div style={{padding:40}}>
          <h1>Has entrado a mi corazón</h1>
        </div>
      )}
    </>
  );
}

export default App;