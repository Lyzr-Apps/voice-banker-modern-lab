'use client'

import { useState, useEffect, useRef, useCallback } from 'react'
import { FiPhone, FiPhoneOff, FiMic, FiMicOff, FiShield, FiClock, FiAlertCircle, FiCheckCircle, FiUser, FiCreditCard, FiFileText, FiArrowRight } from 'react-icons/fi'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Separator } from '@/components/ui/separator'

const AGENT_ID = '698b15d9aeac12eb2f65090a'

type CallState = 'idle' | 'connecting' | 'active' | 'ended'

interface TranscriptEntry {
  speaker: string
  text: string
  timestamp: string
}

// ----- Voice Pulse Animation Component -----
function VoicePulse({ isActive, size = 'lg', color = 'primary' }: { isActive: boolean; size?: 'sm' | 'lg'; color?: 'primary' | 'accent' }) {
  const baseSize = size === 'lg' ? 'w-40 h-40' : 'w-10 h-10'
  const ringBase = size === 'lg' ? 160 : 40
  const colorClass = color === 'primary' ? 'bg-primary' : 'bg-accent'
  const ringColor = color === 'primary' ? 'border-primary/30' : 'border-accent/30'

  return (
    <div className="relative flex items-center justify-center">
      {isActive && (
        <>
          <div
            className={`absolute rounded-full ${ringColor} border-2 animate-ping`}
            style={{ width: ringBase + 40, height: ringBase + 40, animationDuration: '1.5s' }}
          />
          <div
            className={`absolute rounded-full ${ringColor} border-2 animate-ping`}
            style={{ width: ringBase + 80, height: ringBase + 80, animationDuration: '2s', animationDelay: '0.3s' }}
          />
          <div
            className={`absolute rounded-full ${ringColor} border`}
            style={{ width: ringBase + 120, height: ringBase + 120, animationDuration: '2.5s', animationDelay: '0.6s' }}
          />
        </>
      )}
      <div className={`${baseSize} rounded-full ${colorClass} flex items-center justify-center shadow-lg transition-transform duration-300 ${isActive ? 'scale-110' : 'scale-100'}`}>
        {size === 'lg' ? (
          <FiUser className="w-16 h-16 text-primary-foreground" />
        ) : (
          <FiMic className="w-5 h-5 text-primary-foreground" />
        )}
      </div>
    </div>
  )
}

// ----- Status Badge Component -----
function StatusBadge({ status }: { status: string }) {
  const getVariant = () => {
    switch (status) {
      case 'Connecting': return 'secondary'
      case 'Verifying Identity': return 'outline'
      case 'Gathering Details': return 'outline'
      case 'Confirming Dispute': return 'outline'
      case 'Completed': return 'default'
      default: return 'secondary'
    }
  }

  const getIcon = () => {
    switch (status) {
      case 'Connecting': return <FiClock className="w-3 h-3 mr-1" />
      case 'Verifying Identity': return <FiShield className="w-3 h-3 mr-1" />
      case 'Gathering Details': return <FiFileText className="w-3 h-3 mr-1" />
      case 'Confirming Dispute': return <FiCheckCircle className="w-3 h-3 mr-1" />
      case 'Completed': return <FiCheckCircle className="w-3 h-3 mr-1" />
      default: return null
    }
  }

  return (
    <Badge variant={getVariant()} className="font-sans text-xs tracking-wide">
      {getIcon()}
      {status}
    </Badge>
  )
}

// ----- Transcript Item Component -----
function TranscriptItem({ entry }: { entry: TranscriptEntry }) {
  const isAgent = entry.speaker === 'Agent'

  return (
    <div className={`flex gap-3 py-3 ${isAgent ? '' : 'flex-row-reverse'}`}>
      <div className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center text-xs font-sans font-medium ${isAgent ? 'bg-primary text-primary-foreground' : 'bg-secondary text-secondary-foreground'}`}>
        {isAgent ? 'A' : 'Y'}
      </div>
      <div className={`flex flex-col max-w-[80%] ${isAgent ? 'items-start' : 'items-end'}`}>
        <div className="flex items-center gap-2 mb-1">
          <span className="text-xs font-sans font-medium text-muted-foreground">{entry.speaker}</span>
          <span className="text-xs text-muted-foreground">{entry.timestamp}</span>
        </div>
        <div className={`rounded-lg px-3 py-2 text-sm leading-relaxed ${isAgent ? 'bg-card border border-border/50' : 'bg-primary/10'}`}>
          {entry.text}
        </div>
      </div>
    </div>
  )
}

// ----- Agent Info Card Component -----
function AgentInfoCard({ callState, isAgentSpeaking }: { callState: CallState; isAgentSpeaking: boolean }) {
  const getStatusText = () => {
    if (callState === 'active' && isAgentSpeaking) return 'Speaking...'
    if (callState === 'active') return 'Listening'
    if (callState === 'connecting') return 'Initializing...'
    return 'Standby'
  }

  const getStatusColor = () => {
    if (callState === 'active' && isAgentSpeaking) return 'bg-green-500'
    if (callState === 'active') return 'bg-amber-500'
    if (callState === 'connecting') return 'bg-yellow-500 animate-pulse'
    return 'bg-muted-foreground/50'
  }

  return (
    <Card className="border-border/50">
      <CardContent className="p-4">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-full bg-primary flex items-center justify-center flex-shrink-0">
            <FiCreditCard className="w-4 h-4 text-primary-foreground" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-sans font-medium text-foreground truncate">Credit Card Dispute Agent</p>
            <p className="text-xs text-muted-foreground truncate">AI-powered dispute resolution assistant</p>
          </div>
          <div className="flex items-center gap-1.5 flex-shrink-0">
            <div className={`w-2 h-2 rounded-full ${getStatusColor()}`} />
            <span className="text-xs text-muted-foreground font-sans">{getStatusText()}</span>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

// ===== MAIN PAGE COMPONENT =====
export default function Home() {
  const [callState, setCallState] = useState<CallState>('idle')
  const [isMuted, setIsMuted] = useState(false)
  const [callDuration, setCallDuration] = useState(0)
  const [disputeStatus, setDisputeStatus] = useState<string>('Connecting')
  const [transcripts, setTranscripts] = useState<TranscriptEntry[]>([])
  const [isAgentSpeaking, setIsAgentSpeaking] = useState(false)
  const [isUserSpeaking, setIsUserSpeaking] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const wsRef = useRef<WebSocket | null>(null)
  const audioContextRef = useRef<AudioContext | null>(null)
  const streamRef = useRef<MediaStream | null>(null)
  const processorRef = useRef<ScriptProcessorNode | null>(null)
  const sampleRateRef = useRef<number>(24000)
  const callTimerRef = useRef<ReturnType<typeof setInterval> | null>(null)
  const isMutedRef = useRef(false)
  const scrollAreaRef = useRef<HTMLDivElement | null>(null)
  const agentSpeakingTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  // Keep mute ref in sync
  useEffect(() => {
    isMutedRef.current = isMuted
  }, [isMuted])

  // Auto-scroll transcript
  useEffect(() => {
    if (scrollAreaRef.current) {
      const scrollContainer = scrollAreaRef.current.querySelector('[data-radix-scroll-area-viewport]')
      if (scrollContainer) {
        scrollContainer.scrollTop = scrollContainer.scrollHeight
      }
    }
  }, [transcripts])

  // Format duration
  const formatDuration = useCallback((seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`
  }, [])

  // Handle transcript messages
  const handleTranscript = useCallback((msg: Record<string, unknown>) => {
    const speaker = msg.role === 'assistant' ? 'Agent' : 'You'
    const now = new Date()
    const timestamp = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    const text = typeof msg.text === 'string' ? msg.text : ''

    setTranscripts(prev => {
      if (msg.is_partial && prev.length > 0 && prev[prev.length - 1].speaker === speaker) {
        const updated = [...prev]
        updated[updated.length - 1] = { speaker, text, timestamp }
        return updated
      }
      return [...prev, { speaker, text, timestamp }]
    })

    // Update dispute status based on conversation content
    const lowerText = text.toLowerCase()
    if (lowerText.includes('verify') || lowerText.includes('zip code') || lowerText.includes('security') || lowerText.includes('identity') || lowerText.includes('last four')) {
      setDisputeStatus('Verifying Identity')
    } else if (lowerText.includes('transaction') || lowerText.includes('merchant') || lowerText.includes('amount') || lowerText.includes('dispute') || lowerText.includes('charge')) {
      setDisputeStatus('Gathering Details')
    } else if (lowerText.includes('confirm') || lowerText.includes('summary') || lowerText.includes('reference') || lowerText.includes('filed') || lowerText.includes('provisional')) {
      setDisputeStatus('Confirming Dispute')
    }
  }, [])

  // Play received audio
  const playAudio = useCallback((base64Audio: string) => {
    try {
      const binaryString = atob(base64Audio)
      const bytes = new Uint8Array(binaryString.length)
      for (let i = 0; i < binaryString.length; i++) {
        bytes[i] = binaryString.charCodeAt(i)
      }

      const pcm16 = new Int16Array(bytes.buffer)
      const float32 = new Float32Array(pcm16.length)
      for (let i = 0; i < pcm16.length; i++) {
        float32[i] = pcm16[i] / 0x8000
      }

      const audioContext = audioContextRef.current || new AudioContext({ sampleRate: sampleRateRef.current })
      if (!audioContextRef.current) audioContextRef.current = audioContext

      const buffer = audioContext.createBuffer(1, float32.length, sampleRateRef.current)
      buffer.copyToChannel(float32, 0)

      const source = audioContext.createBufferSource()
      source.buffer = buffer
      source.connect(audioContext.destination)
      source.start()
    } catch (err) {
      console.error('Audio playback error:', err)
    }
  }, [])

  // Start microphone capture
  const startMicrophone = useCallback(async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      streamRef.current = stream

      const audioContext = new AudioContext({ sampleRate: sampleRateRef.current })
      audioContextRef.current = audioContext

      const source = audioContext.createMediaStreamSource(stream)
      const processor = audioContext.createScriptProcessor(4096, 1, 1)
      processorRef.current = processor

      processor.onaudioprocess = (e) => {
        if (isMutedRef.current || wsRef.current?.readyState !== WebSocket.OPEN) return

        const inputData = e.inputBuffer.getChannelData(0)

        let sum = 0
        for (let i = 0; i < inputData.length; i++) {
          sum += inputData[i] * inputData[i]
        }
        const rms = Math.sqrt(sum / inputData.length)
        setIsUserSpeaking(rms > 0.01)

        const pcm16 = new Int16Array(inputData.length)
        for (let i = 0; i < inputData.length; i++) {
          const s = Math.max(-1, Math.min(1, inputData[i]))
          pcm16[i] = s < 0 ? s * 0x8000 : s * 0x7FFF
        }

        const bytes = new Uint8Array(pcm16.buffer)
        let binary = ''
        for (let i = 0; i < bytes.length; i++) {
          binary += String.fromCharCode(bytes[i])
        }
        const base64 = btoa(binary)

        wsRef.current?.send(JSON.stringify({
          type: 'audio',
          audio: base64,
          sampleRate: sampleRateRef.current,
        }))
      }

      source.connect(processor)
      processor.connect(audioContext.destination)
    } catch (err) {
      console.error('Microphone error:', err)
      setError('Microphone access is required for voice calls. Please allow microphone access and try again.')
    }
  }, [])

  // End call
  const endCall = useCallback(() => {
    if (wsRef.current) {
      wsRef.current.close()
      wsRef.current = null
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop())
      streamRef.current = null
    }
    if (processorRef.current) {
      processorRef.current.disconnect()
      processorRef.current = null
    }
    if (audioContextRef.current) {
      audioContextRef.current.close()
      audioContextRef.current = null
    }
    if (callTimerRef.current) {
      clearInterval(callTimerRef.current)
      callTimerRef.current = null
    }
    if (agentSpeakingTimeoutRef.current) {
      clearTimeout(agentSpeakingTimeoutRef.current)
      agentSpeakingTimeoutRef.current = null
    }
    setCallState('ended')
    setDisputeStatus('Completed')
    setIsAgentSpeaking(false)
    setIsUserSpeaking(false)
  }, [])

  // Start call
  const startCall = useCallback(async () => {
    setCallState('connecting')
    setDisputeStatus('Connecting')
    setError(null)
    setTranscripts([])
    setCallDuration(0)

    try {
      const res = await fetch('https://voice-sip.studio.lyzr.ai/session/start', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ agentId: AGENT_ID }),
      })

      if (!res.ok) {
        throw new Error(`Session start failed: ${res.status}`)
      }

      const data = await res.json()
      const wsUrl = data.wsUrl
      sampleRateRef.current = data.audioConfig?.sampleRate || 24000

      const ws = new WebSocket(wsUrl)
      wsRef.current = ws

      ws.onopen = () => {
        setCallState('active')
        setDisputeStatus('Verifying Identity')
        callTimerRef.current = setInterval(() => {
          setCallDuration(prev => prev + 1)
        }, 1000)
        startMicrophone()
      }

      ws.onmessage = (event) => {
        try {
          const msg = JSON.parse(event.data)

          if (msg.type === 'audio') {
            setIsAgentSpeaking(true)
            playAudio(msg.audio)
            if (agentSpeakingTimeoutRef.current) {
              clearTimeout(agentSpeakingTimeoutRef.current)
            }
            agentSpeakingTimeoutRef.current = setTimeout(() => setIsAgentSpeaking(false), 500)
          } else if (msg.type === 'transcript') {
            handleTranscript(msg)
          } else if (msg.type === 'thinking') {
            // Agent is processing
          } else if (msg.type === 'clear') {
            // Clear interrupted audio
          } else if (msg.type === 'error') {
            console.error('Voice error:', msg)
            setError(typeof msg.message === 'string' ? msg.message : 'A voice error occurred.')
          }
        } catch (parseErr) {
          console.error('Failed to parse WebSocket message:', parseErr)
        }
      }

      ws.onclose = () => {
        endCall()
      }

      ws.onerror = () => {
        console.error('WebSocket error')
        setError('Connection error. Please try again.')
        endCall()
      }
    } catch (err) {
      console.error('Failed to start call:', err)
      setError(err instanceof Error ? err.message : 'Failed to start call. Please try again.')
      setCallState('idle')
    }
  }, [startMicrophone, playAudio, handleTranscript, endCall])

  // Toggle mute
  const toggleMute = useCallback(() => {
    setIsMuted(prev => {
      const newVal = !prev
      isMutedRef.current = newVal
      if (streamRef.current) {
        streamRef.current.getAudioTracks().forEach(track => {
          track.enabled = !newVal
        })
      }
      return newVal
    })
  }, [])

  // Start new call (reset from ended state)
  const startNewCall = useCallback(() => {
    setCallState('idle')
    setTranscripts([])
    setCallDuration(0)
    setDisputeStatus('Connecting')
    setError(null)
  }, [])

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (wsRef.current) {
        wsRef.current.close()
        wsRef.current = null
      }
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop())
        streamRef.current = null
      }
      if (processorRef.current) {
        processorRef.current.disconnect()
        processorRef.current = null
      }
      if (audioContextRef.current) {
        audioContextRef.current.close()
        audioContextRef.current = null
      }
      if (callTimerRef.current) {
        clearInterval(callTimerRef.current)
        callTimerRef.current = null
      }
      if (agentSpeakingTimeoutRef.current) {
        clearTimeout(agentSpeakingTimeoutRef.current)
        agentSpeakingTimeoutRef.current = null
      }
    }
  }, [])

  // ===== IDLE STATE =====
  if (callState === 'idle') {
    return (
      <div className="min-h-screen bg-background text-foreground flex items-center justify-center p-4">
        <div className="w-full max-w-md space-y-6">
          <Card className="border-border/50 shadow-lg">
            <CardHeader className="text-center space-y-4 pb-2">
              <div className="mx-auto w-16 h-16 rounded-full bg-primary flex items-center justify-center shadow-md">
                <FiCreditCard className="w-8 h-8 text-primary-foreground" />
              </div>
              <div>
                <CardTitle className="text-2xl font-serif font-semibold tracking-tight">Credit Card Dispute Services</CardTitle>
                <CardDescription className="mt-2 text-sm leading-relaxed">
                  Speak directly with our AI dispute specialist to file and resolve credit card transaction disputes securely and efficiently.
                </CardDescription>
              </div>
            </CardHeader>

            <CardContent className="space-y-4 pt-4">
              <div className="space-y-3">
                <div className="flex items-start gap-3 p-3 rounded-lg bg-secondary/50">
                  <FiShield className="w-5 h-5 text-primary mt-0.5 flex-shrink-0" />
                  <div>
                    <p className="text-sm font-sans font-medium">Secure & Encrypted</p>
                    <p className="text-xs text-muted-foreground">Your call is protected with end-to-end encryption</p>
                  </div>
                </div>
                <div className="flex items-start gap-3 p-3 rounded-lg bg-secondary/50">
                  <FiClock className="w-5 h-5 text-primary mt-0.5 flex-shrink-0" />
                  <div>
                    <p className="text-sm font-sans font-medium">Quick Resolution</p>
                    <p className="text-xs text-muted-foreground">Most disputes are filed in under 5 minutes</p>
                  </div>
                </div>
                <div className="flex items-start gap-3 p-3 rounded-lg bg-secondary/50">
                  <FiFileText className="w-5 h-5 text-primary mt-0.5 flex-shrink-0" />
                  <div>
                    <p className="text-sm font-sans font-medium">Complete Documentation</p>
                    <p className="text-xs text-muted-foreground">Receive a full transcript and reference number</p>
                  </div>
                </div>
              </div>

              {error && (
                <div className="flex items-center gap-2 p-3 rounded-lg bg-destructive/10 text-destructive text-sm">
                  <FiAlertCircle className="w-4 h-4 flex-shrink-0" />
                  <span>{error}</span>
                </div>
              )}
            </CardContent>

            <CardFooter className="flex flex-col gap-3 pt-2">
              <Button onClick={startCall} className="w-full h-12 text-base font-sans font-medium shadow-md" size="lg">
                <FiPhone className="w-5 h-5 mr-2" />
                Start Dispute Call
              </Button>
              <p className="text-xs text-center text-muted-foreground">
                By starting a call, you agree to our terms of service. Your voice data is processed securely and not stored.
              </p>
            </CardFooter>
          </Card>

          <AgentInfoCard callState={callState} isAgentSpeaking={isAgentSpeaking} />
        </div>
      </div>
    )
  }

  // ===== CONNECTING STATE =====
  if (callState === 'connecting') {
    return (
      <div className="min-h-screen bg-background text-foreground flex items-center justify-center p-4">
        <div className="w-full max-w-md space-y-6">
          <Card className="border-border/50 shadow-lg">
            <CardContent className="py-16 flex flex-col items-center gap-6">
              <div className="relative">
                <div className="w-20 h-20 rounded-full bg-primary flex items-center justify-center animate-pulse">
                  <FiPhone className="w-8 h-8 text-primary-foreground" />
                </div>
                <div className="absolute inset-0 w-20 h-20 rounded-full border-2 border-primary/30 animate-ping" />
              </div>
              <div className="text-center space-y-2">
                <p className="text-lg font-serif font-semibold">Connecting...</p>
                <p className="text-sm text-muted-foreground">Establishing a secure voice connection</p>
              </div>
              <StatusBadge status="Connecting" />
            </CardContent>
          </Card>

          <AgentInfoCard callState={callState} isAgentSpeaking={false} />
        </div>
      </div>
    )
  }

  // ===== ENDED STATE =====
  if (callState === 'ended') {
    const hasTranscripts = transcripts.length > 0

    return (
      <div className="min-h-screen bg-background text-foreground flex items-center justify-center p-4">
        <div className="w-full max-w-lg space-y-6">
          <Card className="border-border/50 shadow-lg">
            <CardHeader className="text-center space-y-3 pb-2">
              <div className="mx-auto w-14 h-14 rounded-full bg-green-100 flex items-center justify-center">
                <FiCheckCircle className="w-7 h-7 text-green-700" />
              </div>
              <div>
                <CardTitle className="text-xl font-serif font-semibold">Call Completed</CardTitle>
                <CardDescription className="text-sm">
                  Your dispute call lasted {formatDuration(callDuration)}
                </CardDescription>
              </div>
            </CardHeader>

            <CardContent className="space-y-4 pt-2">
              <div className="grid grid-cols-2 gap-3">
                <div className="p-3 rounded-lg bg-secondary/50 text-center">
                  <p className="text-xs text-muted-foreground font-sans uppercase tracking-wider">Duration</p>
                  <p className="text-lg font-sans font-semibold mt-1">{formatDuration(callDuration)}</p>
                </div>
                <div className="p-3 rounded-lg bg-secondary/50 text-center">
                  <p className="text-xs text-muted-foreground font-sans uppercase tracking-wider">Status</p>
                  <p className="text-lg font-sans font-semibold mt-1 text-green-700">Filed</p>
                </div>
              </div>

              <Separator />

              <div className="space-y-2">
                <p className="text-sm font-sans font-medium">What Happens Next</p>
                <div className="space-y-2 text-sm text-muted-foreground">
                  <div className="flex items-start gap-2">
                    <FiArrowRight className="w-4 h-4 mt-0.5 flex-shrink-0 text-primary" />
                    <span>Your dispute has been submitted for review</span>
                  </div>
                  <div className="flex items-start gap-2">
                    <FiArrowRight className="w-4 h-4 mt-0.5 flex-shrink-0 text-primary" />
                    <span>Provisional credit may be applied within 1-2 business days</span>
                  </div>
                  <div className="flex items-start gap-2">
                    <FiArrowRight className="w-4 h-4 mt-0.5 flex-shrink-0 text-primary" />
                    <span>Investigation typically concludes within 30-60 days</span>
                  </div>
                </div>
              </div>

              {hasTranscripts && (
                <>
                  <Separator />
                  <div className="space-y-2">
                    <p className="text-sm font-sans font-medium">Call Transcript</p>
                    <ScrollArea className="h-48 rounded-lg border border-border/50 bg-background">
                      <div className="p-3 space-y-1">
                        {transcripts.map((entry, index) => (
                          <TranscriptItem key={index} entry={entry} />
                        ))}
                      </div>
                    </ScrollArea>
                  </div>
                </>
              )}
            </CardContent>

            <CardFooter className="pt-2">
              <Button onClick={startNewCall} className="w-full font-sans font-medium" variant="outline">
                <FiPhone className="w-4 h-4 mr-2" />
                Start New Call
              </Button>
            </CardFooter>
          </Card>

          <AgentInfoCard callState={callState} isAgentSpeaking={false} />
        </div>
      </div>
    )
  }

  // ===== ACTIVE CALL STATE =====
  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col">
      {/* Header */}
      <header className="border-b border-border/50 bg-card/80 backdrop-blur-sm sticky top-0 z-10">
        <div className="max-w-2xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center">
              <FiCreditCard className="w-4 h-4 text-primary-foreground" />
            </div>
            <div>
              <h1 className="text-sm font-serif font-semibold leading-tight">Credit Card Disputes</h1>
              <p className="text-xs text-muted-foreground font-sans">Secure Voice Session</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-secondary/70 text-sm font-sans font-medium tabular-nums">
              <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
              {formatDuration(callDuration)}
            </div>
            <StatusBadge status={disputeStatus} />
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="flex-1 flex flex-col max-w-2xl mx-auto w-full">
        {/* Voice Visualization Area */}
        <div className="flex flex-col items-center justify-center py-8 px-4 gap-6">
          <VoicePulse isActive={isAgentSpeaking} size="lg" color="primary" />
          <div className="text-center space-y-1">
            <p className="text-sm font-sans font-medium">
              {isAgentSpeaking ? 'Agent is speaking...' : isUserSpeaking ? 'Listening to you...' : 'Listening...'}
            </p>
            <p className="text-xs text-muted-foreground">Credit Card Dispute Specialist</p>
          </div>

          {/* User speaking indicator */}
          <div className="flex items-center gap-3">
            <div className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-sans transition-all duration-300 ${isUserSpeaking ? 'bg-accent/20 text-accent-foreground' : 'bg-secondary/50 text-muted-foreground'}`}>
              <div className={`w-2 h-2 rounded-full transition-colors ${isUserSpeaking ? 'bg-accent animate-pulse' : 'bg-muted-foreground/40'}`} />
              <FiMic className="w-3 h-3" />
              <span>{isMuted ? 'Muted' : isUserSpeaking ? 'Speaking' : 'Your Microphone'}</span>
            </div>
          </div>
        </div>

        {/* Error display */}
        {error && (
          <div className="mx-4 mb-3 flex items-center gap-2 p-3 rounded-lg bg-destructive/10 text-destructive text-sm">
            <FiAlertCircle className="w-4 h-4 flex-shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Transcript Panel */}
        <div className="flex-1 px-4 pb-4 min-h-0">
          <Card className="border-border/50 h-full flex flex-col">
            <CardHeader className="py-3 px-4">
              <div className="flex items-center justify-between">
                <CardTitle className="text-sm font-sans font-medium">Live Transcript</CardTitle>
                <Badge variant="secondary" className="text-xs font-sans">
                  {transcripts.length} {transcripts.length === 1 ? 'message' : 'messages'}
                </Badge>
              </div>
            </CardHeader>
            <Separator />
            <CardContent className="flex-1 p-0 min-h-0">
              <ScrollArea className="h-[280px]" ref={scrollAreaRef}>
                <div className="p-4">
                  {transcripts.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-10 text-center">
                      <FiFileText className="w-8 h-8 text-muted-foreground/40 mb-3" />
                      <p className="text-sm text-muted-foreground">Transcript will appear here as the conversation progresses</p>
                    </div>
                  ) : (
                    <div className="space-y-1">
                      {transcripts.map((entry, index) => (
                        <TranscriptItem key={index} entry={entry} />
                      ))}
                    </div>
                  )}
                </div>
              </ScrollArea>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Call Controls */}
      <div className="border-t border-border/50 bg-card/80 backdrop-blur-sm sticky bottom-0">
        <div className="max-w-2xl mx-auto px-4 py-4 flex items-center justify-center gap-4">
          <Button
            variant={isMuted ? 'destructive' : 'secondary'}
            size="lg"
            onClick={toggleMute}
            className="rounded-full w-14 h-14 p-0 shadow-md"
          >
            {isMuted ? <FiMicOff className="w-6 h-6" /> : <FiMic className="w-6 h-6" />}
          </Button>

          <Button
            variant="destructive"
            size="lg"
            onClick={endCall}
            className="rounded-full w-16 h-16 p-0 shadow-lg"
          >
            <FiPhoneOff className="w-7 h-7" />
          </Button>
        </div>

        {/* Agent info footer */}
        <div className="max-w-2xl mx-auto px-4 pb-3">
          <AgentInfoCard callState={callState} isAgentSpeaking={isAgentSpeaking} />
        </div>
      </div>
    </div>
  )
}
