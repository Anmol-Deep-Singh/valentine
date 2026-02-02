import React, { useState, useRef, useEffect } from 'react'
import './App.css'

const App = () => {
  const [selection, setSelection] = useState(null)
  const [noPosition, setNoPosition] = useState(null)
  const cardRef = useRef(null)
  const noButtonRef = useRef(null)
  const [catHappy, setCatHappy] = useState(false)

  const moveNoButton = () => {
    if (!cardRef.current || !noButtonRef.current) return
    const container = cardRef.current
    const button = noButtonRef.current

    // Use client/offset sizes so left/top are computed relative to the container box
    const padding = 12
    const containerW = Math.max(0, container.clientWidth - padding)
    const containerH = Math.max(0, container.clientHeight - padding)
    const buttonW = Math.min(button.offsetWidth, containerW)
    const buttonH = Math.min(button.offsetHeight, containerH)

    const maxX = Math.max(0, containerW - buttonW)
    const maxY = Math.max(0, containerH - buttonH)

    // Generate random position within bounds and clamp to be safe
    let newX = Math.floor(Math.random() * (maxX + 1))
    let newY = Math.floor(Math.random() * (maxY + 1))

    newX = Math.min(Math.max(0, newX), maxX)
    newY = Math.min(Math.max(0, newY), maxY)

    setNoPosition({ x: newX, y: newY })
  }

  // continuous chase: move whenever the pointer is within threshold using RAF to avoid flooding
  const pendingRAF = useRef(false)
  const handleMouseMove = (e) => {
    if (!cardRef.current || !noButtonRef.current) return

    const btn = noButtonRef.current.getBoundingClientRect()
    const cx = btn.left + btn.width / 2
    const cy = btn.top + btn.height / 2
    const dx = e.clientX - cx
    const dy = e.clientY - cy
    const dist = Math.hypot(dx, dy)

    const THRESHOLD = 100 // pixels
    if (dist < THRESHOLD && !pendingRAF.current) {
      pendingRAF.current = true
      window.requestAnimationFrame(() => {
        moveNoButton()
        // allow subsequent moves
        pendingRAF.current = false
      })
    }
  }

  // global fallback: listen to native mouse/pointer events on window in case React handlers don't fire
  useEffect(() => {
    const onMove = (e) => {
      if (!cardRef.current || !noButtonRef.current) return
      const btn = noButtonRef.current.getBoundingClientRect()
      const cx = btn.left + btn.width / 2
      const cy = btn.top + btn.height / 2
      const clientX = e.clientX !== undefined ? e.clientX : (e.touches && e.touches[0] && e.touches[0].clientX)
      const clientY = e.clientY !== undefined ? e.clientY : (e.touches && e.touches[0] && e.touches[0].clientY)
      if (clientX == null || clientY == null) return
      const dx = clientX - cx
      const dy = clientY - cy
      const dist = Math.hypot(dx, dy)
      const THRESHOLD = 100
      if (dist < THRESHOLD && !pendingRAF.current) {
        pendingRAF.current = true
        window.requestAnimationFrame(() => {
          moveNoButton()
          pendingRAF.current = false
        })
      }
    }

    window.addEventListener('mousemove', onMove, { passive: true })
    window.addEventListener('pointermove', onMove, { passive: true })
    window.addEventListener('touchmove', onMove, { passive: true })

    return () => {
      window.removeEventListener('mousemove', onMove)
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('touchmove', onMove)
    }
  }, [])

  return (
    <div className="App">
  <div className="card" ref={cardRef} onMouseMove={handleMouseMove}>
        <div
          className={`catimage ${catHappy ? 'happy' : ''}`}
          onClick={() => setCatHappy(true)}
          role="button"
          aria-label={catHappy ? 'Cat is happy' : 'Cat image'}
          tabIndex={0}
          onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') setCatHappy(true) }}
        ></div>
        <div className="choice">
          <label className="choiceOption yes">
            <input
              type="radio"
              name="choice"
              className="choiceInput"
              aria-label="Yes"
              checked={selection === 'yes'}
              onChange={() => { setSelection('yes'); setCatHappy(true); }}
            />
            <span className="choiceBox">YES</span>
          </label>

          <label
            ref={noButtonRef}
            className={`choiceOption no ${noPosition ? 'moved' : ''}`}
            style={
              noPosition
                ? { position: 'absolute', left: `${noPosition.x}px`, top: `${noPosition.y}px`, transition: 'left 60ms linear, top 60ms linear' }
                : undefined
            }
            onMouseEnter={moveNoButton}
            onMouseOver={moveNoButton}
            onPointerEnter={moveNoButton}
            onPointerMove={moveNoButton}
          >
            <input
              type="radio"
              name="choice"
              className="choiceInput"
              aria-label="No"
              checked={selection === 'no'}
              onChange={() => setSelection('no')}
            />
            <span className="choiceBox">NO</span>
          </label>
        </div>
      </div>
    </div>
  )
}

export default App