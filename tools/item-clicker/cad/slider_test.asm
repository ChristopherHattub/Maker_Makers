partdown 3
assembly "Slider test" {
  use case = part("slider_frame.part")
  use pad = part("slider_pad.part")
  frame lane = place(origin: [0, 0, 0], z: [1, 0, 0], x: [0, 0, 1])
  joint slide = prismatic(lane, pad.seat, same_way: true, limit: -3.6..3.6 mm)
  joint base = fixed(world, case.seat, same_way: true)
  check no_collisions()
}
