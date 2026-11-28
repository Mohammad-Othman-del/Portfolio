import type { DemoKind } from '../../data/projects'
import { DecisionTreeDemo } from './DecisionTreeDemo'
import { MatchingDemo } from './MatchingDemo'
import { StateMachineDemo } from './StateMachineDemo'
import { VaultMedia } from './VaultMedia'

/** Picks the interactive demo shown inside an open project. */
export function ProjectDemo({ kind }: { kind: DemoKind }) {
  switch (kind) {
    case 'state-machine': return <StateMachineDemo />
    case 'matching': return <MatchingDemo />
    case 'decision-tree': return <DecisionTreeDemo />
    case 'vault-media': return <VaultMedia />
  }
}
