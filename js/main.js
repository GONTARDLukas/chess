
const canvas = document.getElementById("chessboard")


const ctx = canvas.getContext("2d")

const gridWidth=8
const gridHeight=8
const cellSize=60
canvas.height=gridHeight*cellSize
canvas.width=gridWidth*cellSize
const pairColor="#baca44"
const oddColor="#ffffff"
const highlight="#00800080"
const back = ['rook','knight','bishop','queen','king','bishop','knight','rook'];
const piecesName = ['pawn', 'knight', 'bishop', 'rook', 'queen', 'king']
const piecesImage = {}
let pieces=[]
const straight = [[1, 0], [-1, 0], [0, 1], [0, -1]]
const diagonal = [[1, 1], [1, -1], [-1, 1], [-1, -1]]
const allDirs = [...straight, ...diagonal]
const jumps = [[1, 2], [2, 1], [2, -1], [1, -2], [-1, -2], [-2, -1], [-2, 1], [-1, 2]]
let ready=false
let turn = "white"
let myColor=null
let username="anonyme"
let code=""
showUserMenu();
const selectedPiece = {
    name:"null",
    cords:[],
    possibleMoves:[]
}
function cancel(){
    cancelGame()
    showUserMenu()
}
function host(){
    username = document.getElementById("username").value || "anonyme"
    document.getElementById("player").innerHTML=username
    hideUserMenu()
    createGame()
}
function generateCode(code_size=5){
    let caracters = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789"
    let code=""
    for(var i=0; i<code_size; i++){
        code+=caracters[Math.floor(Math.random()*(caracters.length-1))]
    }
    return code;
}


function joinGameRoom(){
    hideHostMenu();
    showChessboard();
}
function join(){
    const codefield = document.getElementById("codeGuest");
    showChessboard();
    window.joinGame(codefield.value)
}