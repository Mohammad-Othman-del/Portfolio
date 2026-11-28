import type { DemoKind } from '../../data/projects'
import { DecisionTreeDemo } from './DecisionTreeDemo'
import { MarkovDemo } from './MarkovDemo'
import { MatchingDemo } from './MatchingDemo'
import { NandDemo } from './NandDemo'
import { ShellDemo } from './ShellDemo'
import { StateMachineDemo } from './StateMachineDemo'
import { VaultMedia } from './VaultMedia'

/** Picks the interactive demo shown inside an open project. */
export function ProjectDemo({ kind }: { kind: DemoKind }) {
  switch (kind) {
    case 'state-machine': return <StateMachineDemo />
    case 'matching': return <MatchingDemo />
    case 'decision-tree': return <DecisionTreeDemo />
    case 'vault-media': return <VaultMedia />
    case 'nand': return <NandDemo />
    case 'shell': return <ShellDemo />
    case 'markov': return <MarkovDemo />
  }
}
