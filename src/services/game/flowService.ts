import type { GameFlowState } from '@models/GameFlowState'

export const flowService = {
  goToMenu(): GameFlowState {
    return 'menu'
  },
  goToTitle(): GameFlowState {
    return 'title'
  },
  goToInit(): GameFlowState {
    return 'init'
  },
  goToGameplay(): GameFlowState {
    return 'gameplay'
  },
}


