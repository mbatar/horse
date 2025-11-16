export interface Horse {
  id: string
  name: string
  color: string
  condition: number
  position: number
  time: number
}

export interface Lap {
  id: string
  length: number
  name: string
  horses: Horse[]
  result: Horse[]
  status: 'pending' | 'running' | 'paused' | 'finished'
}

export interface Result {
  id: string
  horses: Horse[]
  time: number
}

export interface Program {
  laps: Lap[]
}

export interface Race {
  name: string
  currentLap: number
  program: Program
  horseList: Horse[]
  status: 'pending' | 'running' | 'paused' | 'finished'
}

export type RaceStatus = 'pending' | 'running' | 'paused' | 'finished'
export type LapStatus = 'pending' | 'running' | 'paused' | 'finished'
