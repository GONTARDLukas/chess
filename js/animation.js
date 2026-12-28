
let animating = false
function flyPiece(name, x, y){
    x = toView(x)
    y = toView(y)
    const rect = canvas.getBoundingClientRect()
    const size = rect.width / gridWidth
    const img = piecesImage[name].cloneNode()

    Object.assign(img.style, {
        position: "fixed",
        left: `${rect.left + x * size}px`,
        top: `${rect.top + y * size}px`,
        width: `${size}px`,
        height: `${size}px`,
        pointerEvents: "none",
        zIndex: 10
    })
    document.body.appendChild(img)

    const dx = (Math.random() - 0.5) * 800   // gauche ou droite, au hasard

    img.animate([
        { transform: "translate(0, 0) rotate(0deg) scale(1)", easing: "ease-out" },
        { transform: `translate(${dx / 2}px, -250px) rotate(540deg) scale(2)`, easing: "ease-in" },
        { transform: `translate(${dx}px, 800px) rotate(1080deg) scale(1)` }
    ], 1200).onfinish = () => img.remove()
}
function animateMove(fromX, fromY, toX, toY, captured){
    const vx = toView(fromX), vy = toView(fromY)
    const wx = toView(toX), wy = toView(toY)
    const i = toX + toY * gridWidth
    const piece = pieces[i]
    const start = performance.now()
    animating = true

    function frame(now){
        const t = Math.min((now - start) / 200, 1)

        pieces[i] = captured
        draw()
        pieces[i] = piece

        ctx.drawImage(piecesImage[piece],
            (vx + (wx - vx) * t) * cellSize,
            (vy + (wy - vy) * t) * cellSize,
            cellSize, cellSize)

        if (t < 1) return requestAnimationFrame(frame)

        animating = false
        draw()
        afterMove()
    }
    requestAnimationFrame(frame)
}
function editEffect(x, y){
    x = toView(x)
    y = toView(y)
    // le zoom vise la case de l'impact
    canvas.style.transformOrigin =
        `${(x + 0.5) / gridWidth * 100}% ${(y + 0.5) / gridHeight * 100}%`

    canvas.animate([
        { transform: "scale(1)",                  filter: "none" },
        { transform: "scale(1.8) rotate(4deg)",   filter: "brightness(3)",                offset: 0.08 },
        { transform: "scale(1.6) rotate(-3deg)",  filter: "grayscale(1) contrast(2)",     offset: 0.2 },
        { transform: "scale(1.65) rotate(2deg)",  filter: "grayscale(1) contrast(2)",     offset: 0.35 },
        { transform: "scale(1.6) rotate(0deg)",   filter: "grayscale(1) contrast(1.5)",   offset: 0.7 },
        { transform: "scale(1)",                  filter: "none" }
    ], { duration: 900, easing: "ease-out" })
}
function jumpAttack(fromX, fromY, toX, toY, captured){
    const vx = toView(fromX), vy = toView(fromY)
    const wx = toView(toX), wy = toView(toY)
    const i = toX + toY * gridWidth
    const piece = pieces[i]              // déjà déplacée dans le tableau
    const rect = canvas.getBoundingClientRect()
    const size = rect.width / gridWidth
    const img = piecesImage[piece].cloneNode()
    animating = true

    // pendant le saut, on dessine encore la victime à l'arrivée
    pieces[i] = captured
    draw()
    pieces[i] = piece

    Object.assign(img.style, {
        position: "fixed",
        left: `${rect.left + vx * size}px`,
        top: `${rect.top + vy * size}px`,
        width: `${size}px`,
        height: `${size}px`,
        pointerEvents: "none",
        zIndex: 11
    })
    document.body.appendChild(img)

    // la cloche : avancée régulière + hauteur en parabole
    const frames = []
    for (let k = 0; k <= 20; k++) {
        const t = k / 20
        const height = 4 * t * (1 - t)   // 0 → 1 → 0
        const dx = (wx - vx) * size * t
        const dy = (wy - vy) * size * t - height * 150
        frames.push({ transform: `translate(${dx}px, ${dy}px) scale(${1 + height})` })
    }

    img.animate(frames, 600).onfinish = () => {
        img.remove()
        animating = false
        draw()                           // la pièce est posée
        flyPiece(captured, toX, toY)
        setTimeout(() => updateCount(), 1200) 
        editEffect(toX, toY)
        afterMove(900)
    }
}