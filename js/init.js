
function init(){
    initPieces()
    initListeners()
    initSprites().then(draw)

}
function initListeners(){
    canvas.addEventListener("click", (e)=>{
        console.log(turn, "en échec ?", isInCheck(turn))
        
        let x = e.offsetX;
        let y = e.offsetY;
        let parsedCords = parseCords(x,y)
        let currentPieceX=selectedPiece["cords"][0]
        let currentPieceY=selectedPiece["cords"][1]
        let actualX=parsedCords[0]
        let actualY=parsedCords[1]
        let pieceName=pieces[actualX+actualY*gridHeight]
        for(var move of selectedPiece["possibleMoves"]){
            let moveX=move[0]
            let moveY=move[1]
            
            if(actualX==moveX && actualY==moveY){
                pieces[moveX+moveY*gridHeight]=selectedPiece["name"]
                pieces[currentPieceX+currentPieceY*gridHeight]="null"
                turn = turn === "white" ? "black" : "white"
                deselect()
            }
        }
        if(pieceName!="null"){
            select(actualX, actualY)
        }
        if(actualX==currentPieceX && actualY==currentPieceY){
            deselect()
        }
        draw()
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
