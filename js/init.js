

function init(){
    initPieces()
    initListeners()
    initSprites().then(() => {
        draw()
        ready = true
    })
}
function initListeners(){
    canvas.addEventListener("click", async (e)=>{
        if (animating || turn !==myColor) return   // on ignore les clics pendant l'animation

        const [x, y] = parseCords(e.offsetX, e.offsetY).map(toView)
        const [fromX, fromY] = selectedPiece.cords
        const isMove = selectedPiece.possibleMoves.some(([mx, my]) => mx === x && my === y)

        if (isMove) {
            const move = { fromX, fromY, x, y }
            const isPawn = selectedPiece.name.endsWith("pawn")
            deselect()
            draw()
            if (isPawn && (y === 0 || y === 7)) move.promotion = await choosePromotion(myColor)
            sendMove(move)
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
init()