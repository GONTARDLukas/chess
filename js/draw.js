function draw(){
    drawBoard()
    drawPieces()
}


function drawBoard(){
    ctx.clearRect(0,0,cellSize*gridWidth, cellSize*gridHeight)
    for(var x=0; x<gridWidth; x++){       
        for(var y=0; y<gridHeight; y++){
            if((x+y)%2==0){
                ctx.fillStyle=pairColor
            } else {
                ctx.fillStyle=oddColor
            }
            ctx.fillRect(x*cellSize, y*cellSize, cellSize, cellSize )
        }
    }
    drawCoordinates()
    drawHighlight(selectedPiece["cords"][0], selectedPiece["cords"][1])
    
}

function drawPossibleMoves(x,y,piece){
    let moves=[]
    for(var move of selectedPiece.possibleMoves){
        ctx.beginPath();
        ctx.arc((0.5+toView(move[0]))*cellSize, (0.5+toView(move[1]))*cellSize, cellSize/6, 0, Math.PI*2)
        ctx.fill()
    }
}

function drawHighlight(x,y){
    ctx.fillStyle=highlight;
    ctx.fillRect(toView(x)*cellSize, toView(y)*cellSize, cellSize, cellSize)
}

function drawPieces(){
    pieces.forEach((piece, i) => {
        if(piece!="null")
        ctx.drawImage(piecesImage[piece], toView(i % gridWidth)*cellSize, toView(Math.floor(i/gridWidth))*cellSize, cellSize, cellSize)
    })
    drawPossibleMoves(selectedPiece["cords"][0], selectedPiece["cords"][1], selectedPiece["name"]);

}

function drawCoordinates(){
    ctx.font = "bold 12px sans-serif"

    for (let i = 0; i < 8; i++) {
        ctx.fillStyle = i % 2 === 0 ? oddColor : pairColor
        ctx.textAlign = "left"
        ctx.textBaseline = "top"
        ctx.fillText(8 - toView(i), 3, i * cellSize + 3)

        ctx.fillStyle = (i + 7) % 2 === 0 ? oddColor : pairColor
        ctx.textAlign = "right"
        ctx.textBaseline = "bottom"
        ctx.fillText("abcdefgh"[toView(i)], (i + 1) * cellSize - 3, 8 * cellSize - 3)
    }
}