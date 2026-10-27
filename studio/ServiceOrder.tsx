import { Box, Button, Card, Flex, Stack, Text } from '@sanity/ui'
import { insert, unset, type ArrayOfObjectsInputProps } from 'sanity'

export function ServiceOrder(props: ArrayOfObjectsInputProps) {
  const services = (props.value || []) as { _key: string; title?: string }[]
  function move(index: number, direction: -1 | 1) {
    const item = services[index]
    const neighbor = services[index + direction]
    if (!item || !neighbor || props.readOnly) return
    props.onChange([unset([{ _key: item._key }]), insert([item], direction === -1 ? 'before' : 'after', [{ _key: neighbor._key }])])
  }
  return <Stack gap={4}>{props.renderDefault(props)}{services.length > 1 && <Card padding={3} border radius={2}><Stack gap={3}><Text size={1} weight="semibold">Redoslijed prikaza na stranici</Text>{services.map((service, index) => <Flex key={service._key} gap={2} align="center"><Box flex={1}><Text size={1}>{index + 1}. {String(service.title || 'Nova usluga')}</Text></Box><Button text="↑" aria-label={`Pomakni ${String(service.title || 'uslugu')} gore`} disabled={index === 0 || props.readOnly} onClick={() => move(index, -1)} mode="ghost" /><Button text="↓" aria-label={`Pomakni ${String(service.title || 'uslugu')} dolje`} disabled={index === services.length - 1 || props.readOnly} onClick={() => move(index, 1)} mode="ghost" /></Flex>)}</Stack></Card>}</Stack>
}
