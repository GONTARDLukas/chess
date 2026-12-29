
  import { initializeApp } from "https://www.gstatic.com/firebasejs/13.5.1/firebase-app.js"
  import { getDatabase, ref, push, onChildAdded, onValue, get, runTransaction }
  from "https://www.gstatic.com/firebasejs/13.5.1/firebase-database.js"

  const firebaseConfig = {

    apiKey: "AIzaSyBPx2W5-EOpPrnjnslpb7Bbgd9AR4xwudg",

    authDomain: "chess-7da1d.firebaseapp.com",

    databaseURL: "https://chess-7da1d-default-rtdb.europe-west1.firebasedatabase.app",

    projectId: "chess-7da1d",

    storageBucket: "chess-7da1d.firebasestorage.app",

    messagingSenderId: "773880040781",

    appId: "1:773880040781:web:1e566afb7b3f433e0cbb04"

  };

  window.sendMove = move => push(movesRef, move)
  // Initialize Firebase
  const db = getDatabase(initializeApp(firebaseConfig))
  let movesRef = null
  let stopWaiting = null
  const queue = []
  const playerId =  Date.now().toString(36) + Math.random().toString(36).substring(2);

  window.createGame = async () => {
    let created = false
    while (!created) {   // recommence si le code existe déjà
        code = generateCode()
        const result = await runTransaction(ref(db, `games/${code}`), game =>
            game === null ? { players: { white: { id: playerId, name: username } } } : undefined)
        created = result.committed
    }
    showHostMenu()
    stopWaiting = onValue(ref(db, `games/${code}/players/black`), snapshot => {
        if (!snapshot.exists()) return
        stopWaiting()
        startGame("white")
    })
}
window.joinGame = async (input) => {
    username = document.getElementById("username").value || "anonyme"
    input = input.toUpperCase()
    console.log(input)
    if (!/^[A-Z0-9]{5}$/.test(input)) return alert("Le code fait 5 caractères")

    const host = await get(ref(db, `games/${input}/players/white`))
    console.log("host ",host)
    if (!host.exists()) return alert("Code inconnu")

    const result = await runTransaction(ref(db, `games/${input}/players/black`),
        current => current ?? { id: playerId, name: username })
    console.log("result ",result)
    if (result.snapshot.val().id !== playerId) return alert("Partie pleine")
    console.log(result.snapshot.val().name)
    code = input
    console.log(code)
    startGame("black")
}

window.cancelGame = () => stopWaiting?.()
window.sendMove = move => push(movesRef, move)

function startGame(color){
    myColor = color
    movesRef = ref(db, `games/${code}/moves`)
    onChildAdded(movesRef, snapshot => queue.push(snapshot.val()))

    onValue(ref(db, `games/${code}/players`), snapshot => {
        const players = snapshot.val()
        if (!players) return
        const opponent = color === "white" ? "black" : "white"
        document.getElementById("player").textContent = players[color]?.name ?? ""
        document.getElementById("oponent").textContent = players[opponent]?.name ?? ""
    })

    hideUserMenu()
    hideHostMenu()
    hideGuestMenu()
    if (ready) draw()
    showChessboard()
}

setInterval(() => {
    if (ready && !animating && queue.length) play(queue.shift())
}, 50)

onDisconnect(ref(db, `games/${code}`)).remove()