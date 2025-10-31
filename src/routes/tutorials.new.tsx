import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/tutorials/new')({
  component: RouteComponent,
})

function RouteComponent() {
  return <div>Hello "/tutorials/new"!</div>
}
