const menu = document.getElementById("replayMenu");
const gamestate = document.getElementById("gameState");
const mask = document.getElementById("mask");
const hostmenu = document.getElementById("hostMenu");
const chessboard = document.getElementById("gameboard");
const usermenu = document.getElementById("userMenu");
const guestmenu = document.getElementById("guestMenu");
const codefield = document.getElementById("code");

function showReplayMenu(){
    menu.style.visibility="visible"
    mask.style.visibility="visible"
}
function showChessboard(){
    chessboard.style.visibility="visible"
    hideUserMenu()
    hideHostMenu()
    hideGuestMenu()
    console.log("yay")
}
function setGameState(win, state){

}
function hideReplayMenu(){
    menu.style.visibility="hidden"
    mask.style.visibility="hidden"
}
function hideChessboard(){
    chessboard.style.visibility="hidden"
}
function hideHostMenu(){
    hostmenu.style.visibility="hidden"
}
function hideUserMenu(){
    usermenu.style.visibility="hidden"
}
function hideGuestMenu(){
    guestmenu.style.visibility="hidden"
}
function showHostMenu(){
    hostmenu.style.visibility="visible"
    codefield.value=code
}
function showUserMenu(){
    usermenu.style.visibility="visible"
    menu.style.visibility="hidden"
    mask.style.visibility="hidden"
    hideGuestMenu()
    hideHostMenu()
    hideChessboard();
}

function showGuestMenu(){
    hideUserMenu()
    hideHostMenu()
    hideChessboard();
    guestmenu.style.visibility="visible"
}

function cancelAndReset(){
    resetGame()
    showUserMenu();
}

function replay(){
    resetGame()
    hideReplayMenu()
    sendMove({ rematch: true, fromX: 0, fromY: 0, x: 0, y: 0 })
}