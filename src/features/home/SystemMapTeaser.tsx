import { Link } from 'react-router'
import { topicHref } from '@/components/learning/labels'
import { getTopic } from '@/lib/content'
import { HomeSection } from './HomeSection'

interface PathNode {
  label: string
  role: string
  /** Lesson linked from the node when it is written. */
  topicId: string
}

/** The driveline in order, as most cars share it (a rear-drive car adds a propeller shaft before the differential). */
const POWER_PATH: readonly PathNode[] = [
  { label: 'Engine', role: 'Turns fuel into crankshaft torque', topicId: 'four-stroke-cycle' },
  { label: 'Clutch', role: 'Connects and disconnects the drive', topicId: 'clutch' },
  { label: 'Gearbox', role: 'Trades rotational speed for torque', topicId: 'manual-gearbox' },
  { label: 'Differential', role: 'Lets the driven wheels turn at different speeds', topicId: 'differential' },
  { label: 'Driveshafts', role: 'Carry torque out to the wheel hubs', topicId: 'driveshafts-and-cv-joints' },
  { label: 'Wheels & tyres', role: 'Turn torque into grip on the road', topicId: 'tyres-and-grip' },
]

const ROW = 'flex min-h-12 flex-col justify-center rounded-md px-2 py-1.5'

function NodeBody({ node }: { node: PathNode }) {
  return (
    <>
      <span className="text-sm font-medium text-paper group-hover:text-cyan">{node.label}</span>
      <span className="text-xs leading-snug text-steel-400">{node.role}</span>
    </>
  )
}

/** Homepage closer: the power path from engine to tyres, leading to the full system map. */
export function SystemMapTeaser() {
  return (
    <HomeSection id="power-path" title="From engine to road" action={{ to: '/map', label: 'System map' }}>
      <ol className="flex flex-col">
        {POWER_PATH.map((node, i) => {
          const topic = getTopic(node.topicId)
          const last = i === POWER_PATH.length - 1
          return (
            <li key={node.label} className="relative pl-6">
              {/* The rail is the flow of power; one marker per component. */}
              <span aria-hidden className={`absolute left-[7px] w-px bg-amber/45 ${i === 0 ? 'top-1/2' : 'top-0'} ${last ? 'bottom-1/2' : 'bottom-0'}`} />
              <span aria-hidden className="absolute left-0.5 top-1/2 size-[11px] -translate-y-1/2 rounded-full border-2 border-amber bg-graphite-950" />
              {topic ? (
                <Link to={topicHref(topic)} className={`group transition-colors hover:bg-tint/[0.04] ${ROW}`}>
                  <NodeBody node={node} />
                </Link>
              ) : (
                <div className={ROW}>
                  <NodeBody node={node} />
                </div>
              )}
            </li>
          )
        })}
      </ol>
    </HomeSection>
  )
}
