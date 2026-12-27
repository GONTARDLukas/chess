
function init(){
    initPieces()
    initListeners()
    initSprites().then(draw)

}
function initListeners(){
    canvas.addEventListener("click", (e)=>{
        if (animating) return   // on ignore les clics pendant l'animation

        const [x, y] = parseCords(e.offsetX, e.offsetY)
        const [fromX, fromY] = selectedPiece.cords
        const captured = getPiece(x, y)
        const isCapture = captured !== "null"
        const isMove = selectedPiece.possibleMoves.some(([mx, my]) => mx === x && my === y)

        if (isMove) {
            pieces[x + y * gridWidth] = selectedPiece.name
            pieces[fromX + fromY * gridWidth] = "null"
            turn = turn === "white" ? "black" : "white"
            deselect()
            if (captured !== "null") jumpAttack(fromX, fromY, x, y, captured)
            else animateMove(fromX, fromY, x, y, captured)
        } else {
            if (x === fromX && y === fromY) deselect()
            else select(x, y)
            draw()
        }
    })
}
function initPieces(){
    pieces = [
        ...back.map(p => `black-${p}`),
        ...Array(8).fill("black-pawn"),
        ...Array(32).fill("null"),
        ...Array(8).fill("white-pawn"),
        ...back.map(p => `white-${p}`),
    ]
}
function initSprites(){
    const promises = []
    for(const color of ['white', 'black']){
        for(const name of piecesName){
            promises.push(new Promise((resolve, reject) => {
                const img = new Image();
                img.onload = () => { piecesImage[color+'-'+name] = img; resolve(); };
                img.onerror = reject;
                img.src = `src/${color}-${name}.svg`;
              }));
        }
    }
    return Promise.all(promises)
}
