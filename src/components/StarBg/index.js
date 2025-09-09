import React, { useCallback, useEffect, useMemo, useRef } from 'react'
import { useOnWindowResize } from '../../common/hooks'
import styles from './index.module.css'

function random(min, max) {
    if (arguments.length < 2) {
        max = min
        min = 0
    }

    if (min > max) {
        const hold = max
        max = min
        min = hold
    }

    return Math.floor(Math.random() * (max - min + 1)) + min
}

function maxOrbit(x, y) {
    const max = Math.max(x, y),
        diameter = Math.round(Math.sqrt(max * max + max * max))
    return diameter / 2
}
class Star {
    constructor(w, h, ctx, starCanvas, maxStars) {
        this.ctx = ctx
        this.orbitRadius = random(maxOrbit(w, h))
        this.radius = random(60, this.orbitRadius) / 8
        this.orbitX = w / 2
        this.orbitY = h / 2
        this.timePassed = random(0, maxStars)
        this.speed = random(this.orbitRadius) / 50000000
        this.alpha = random(2, 10) / 10
        this.starCanvas = starCanvas
    }

    draw() {
        const x = Math.sin(this.timePassed) * this.orbitRadius + this.orbitX,
            y = Math.cos(this.timePassed) * this.orbitRadius + this.orbitY,
            twinkle = random(10)

        if (twinkle === 1 && this.alpha > 0) {
            this.alpha -= 0.05
        } else if (twinkle === 2 && this.alpha < 1) {
            this.alpha += 0.05
        }

        this.ctx.globalAlpha = this.alpha
        this.ctx.drawImage(this.starCanvas, x - this.radius / 2, y - this.radius / 2, this.radius, this.radius)
        this.timePassed += this.speed
    }
}

const StarBg = () => {
    const hue = 217,
        starRadius = 100,
        maxStars = 1000//星星数量

    const ref = useRef()
    const dataBridge = useMemo(() => ({
        ctx: null,
        w: 0,
        h: 0,
        runNext: true
    }), [])

    const initCanvas = useCallback(() => {
        const canvas = ref.current
        const ctx = canvas.getContext('2d'),
            w = canvas.width = canvas.clientWidth,
            h = canvas.height = canvas.clientHeight
        dataBridge.ctx = ctx
        dataBridge.w = w
        dataBridge.h = h
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [])

    useOnWindowResize(initCanvas, [], true)
    useEffect(() => {
        dataBridge.runNext = true
        if (!dataBridge.ctx) {
            return
        }
        
        const stars = []
        
        const starCanvas = document.createElement('canvas'),
            ctx2 = starCanvas.getContext('2d')
        starCanvas.width = starRadius
        starCanvas.height = starRadius
        const half = starCanvas.width / 2,
            gradient2 = ctx2.createRadialGradient(half, half, 0, half, half, half)
        gradient2.addColorStop(0.025, '#CCC')
        gradient2.addColorStop(0.1, 'hsl(' + hue + ', 61%, 33%)')
        gradient2.addColorStop(0.25, 'hsl(' + hue + ', 64%, 6%)')
        gradient2.addColorStop(1, 'transparent')
        
        ctx2.fillStyle = gradient2
        ctx2.beginPath()
        ctx2.arc(half, half, half, 0, Math.PI * 2)
        ctx2.fill()
        
        const { w, h, ctx } = dataBridge
        for (let i = 0; i < maxStars; i++) {
            stars.push(new Star(w, h, ctx, starCanvas, maxStars))
        }
        
        animation(ctx, stars)
        
        return () => dataBridge.runNext = false
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [dataBridge, dataBridge.ctx, dataBridge.h, dataBridge.w])
    
    function animation(ctx, stars) {
        ctx.globalCompositeOperation = 'source-over'
        ctx.globalAlpha = 0.5
        ctx.fillStyle = 'hsla(' + hue + ', 64%, 6%, 2)'
        ctx.fillRect(0, 0, dataBridge.w, dataBridge.h)

        ctx.globalCompositeOperation = 'lighter'
        for (let i = 1, l = stars.length; i < l; i++) {
            stars[i].draw()
        }

        window.requestAnimationFrame = window.requestAnimationFrame || function (fn) {
            return setTimeout(fn, 1000 / 60)
        }
        window.cancelAnimationFrame = window.cancelAnimationFrame || clearTimeout

        dataBridge && dataBridge.runNext && window.requestAnimationFrame(() => animation(ctx, stars))
    }

    return <canvas className={styles.container} ref={ref} />
}

export default StarBg