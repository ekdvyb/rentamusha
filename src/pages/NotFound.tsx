import { Link } from 'react-router-dom'
import { Home } from 'lucide-react'
import { EmptyState } from '../components/ui'

export function NotFoundPage() {
  return (
    <div className="container-x max-w-2xl py-20">
      <EmptyState
        icon={<Home size={24} />}
        title="Page not found"
        body="That link does not exist. Try browsing the homes instead."
        action={
          <Link to="/search" className="btn-primary btn-sm">
            Browse homes
          </Link>
        }
      />
    </div>
  )
}
