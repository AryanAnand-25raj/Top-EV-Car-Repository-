import { MANDATORY_DISCLAIMERS } from '@top-ev/shared';

export function App() {
  return (
    <main>
      <header>
        <p>{MANDATORY_DISCLAIMERS.header}</p>
      </header>
      <h1>Indian Auto Insights — Top EV Car Repository</h1>
      <p>{MANDATORY_DISCLAIMERS.specifications}</p>
    </main>
  );
}

export default App;
