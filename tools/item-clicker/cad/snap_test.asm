partdown 3
assembly "Snap fit test" {
  use sleeve = part("sleeve.part")
  use dial = part("dial.part")
  joint spin_free = revolute(sleeve.mouth_top, dial.seat, same_way: true, limit: 0..360 deg)
  check no_collisions()
}
