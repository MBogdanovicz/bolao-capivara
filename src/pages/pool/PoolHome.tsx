import { usePool } from './context'
import Predictions from './Predictions'
import Ranking from './Ranking'

// The pool opens on the predictions while the season runs, and on the final
// ranking once it is over.
export default function PoolHome() {
  const { ended } = usePool()
  return ended ? <Ranking /> : <Predictions />
}
