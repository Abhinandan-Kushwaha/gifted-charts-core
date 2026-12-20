const assert = require('node:assert/strict')
const { test } = require('node:test')
const { createElement } = require('react')
const { renderToStaticMarkup } = require('react-dom/server')
const { useLineChart } = require('../dist/LineChart')

function measure (props) {
  let chart
  function Sample () {
    chart = useLineChart({
      parentWidth: 320,
      height: 200,
      noOfSections: 4,
      stepValue: 10,
      negativeStepValue: 5,
      ...props
    })
    return null
  }
  renderToStaticMarkup(createElement(Sample))
  return chart
}

test('negative values follow the ticks below the X axis', () => {
  const chart = measure({
    data: [{ value: -10 }, { value: 10 }],
    mostNegativeValue: -10
  })
  const origin = chart.getY(0)
  assert.equal(chart.getY(-5), origin + 50)
  assert.equal(chart.getY(10), origin - 50)
  assert.equal(chart.noOfSectionsBelowXAxis, 2)
})

test('the negative scale applies after subtracting the Y axis offset', () => {
  const chart = measure({
    data: [{ value: 15 }, { value: 30 }],
    yAxisOffset: 20,
    noOfSectionsBelowXAxis: 4
  })
  assert.equal(chart.getY(chart.data[0].value), chart.getY(0) + 50)
  assert.equal(chart.noOfSectionsBelowXAxis, 4)
})

test('a wider negative step still puts -1000 two sections below zero', () => {
  const chart = measure({
    data: [{ value: -1000 }, { value: 200 }],
    stepValue: 200,
    negativeStepValue: 500,
    noOfSectionsBelowXAxis: 4
  })
  assert.equal(chart.getY(-1000), chart.getY(0) + 2 * chart.stepHeight)
})
