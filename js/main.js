const canvas = document.getElementById("chessboard")


const ctx = canvas.getContext("2d")
hideReplayMenu()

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

let turn = "white"
const selectedPiece = {
    name:"null",
    cords:[],
    possibleMoves:[]
}

init()
