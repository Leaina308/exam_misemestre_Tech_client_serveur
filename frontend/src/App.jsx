import { useState, useEffect } from 'react'

export default function App() {
  const [message, setmessage] = useState('Changement...');

  useEffect(() => {
    fetch('/api/message')
      .then((res) => {
        if (!res.ok) throw new error ();
        return res.json();
      })
      .then((data) => setMessage(data.message))
      .catch(() => setMessage('Error : Est ce que le backend est lancé?'));
  }, []);

  return <h1>{message}</h1>;
}
