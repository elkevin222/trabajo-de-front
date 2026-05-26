// Simple Todo app with lists, tasks, priorities and drag/drop. Saves to localStorage.
const STORAGE_KEY = 'tudu_data_v1'
const container = document.getElementById('lists-container')
const addListBtn = document.getElementById('add-list-btn')
const clearAllBtn = document.getElementById('clear-all-btn')
const listTemplate = document.getElementById('list-template')
const taskTemplate = document.getElementById('task-template')
let data = { lists: [] }

function uid(){return Date.now().toString(36)+Math.random().toString(36).slice(2,8)}

function load(){
  try{const raw = localStorage.getItem(STORAGE_KEY); if(raw){data = JSON.parse(raw)} }catch(e){console.error(e)}
}
function save(){localStorage.setItem(STORAGE_KEY,JSON.stringify(data))}

function createList(title='Nueva lista'){
  const list = {id:uid(), title, tasks:[]}
  data.lists.push(list); save(); render()
}

function deleteList(listId){data.lists = data.lists.filter(l=>l.id!==listId); save(); render()}
function addTask(listId, title, desc, priority){
  const task = {id:uid(), title, desc, priority, done:false, created:Date.now()}
  const list = data.lists.find(l=>l.id===listId)
  if(!list) return
  list.tasks.push(task); save(); render()
}
function deleteTask(listId, taskId){
  const list = data.lists.find(l=>l.id===listId); if(!list) return
  list.tasks = list.tasks.filter(t=>t.id!==taskId); save(); render()
}
function toggleDone(listId, taskId, done){
  const t = data.lists.find(l=>l.id===listId).tasks.find(t=>t.id===taskId); if(!t) return; t.done = done; save(); render()
}

// Drag & Drop helpers
let drag = {type:null, listId:null, taskId:null, node:null}

function render(){
  container.innerHTML=''
  data.lists.forEach(list=>{
    const frag = listTemplate.content.cloneNode(true)
    const sec = frag.querySelector('.list')
    sec.dataset.id = list.id
    const title = frag.querySelector('.list-title')
    title.textContent = list.title
    title.addEventListener('input', e=>{ list.title = e.target.textContent; save() })

    const tasksEl = frag.querySelector('.tasks')
    list.tasks.forEach(task=>{
      const tfrag = taskTemplate.content.cloneNode(true)
      const tnode = tfrag.querySelector('.task')
      tnode.dataset.id = task.id
      tnode.setAttribute('draggable','true')
      if(task.done) tnode.classList.add('done')
      const titleEl = tfrag.querySelector('.task-title-text')
      const descEl = tfrag.querySelector('.task-desc-text')
      titleEl.textContent = task.title
      descEl.textContent = task.desc || ''
      const doneChk = tfrag.querySelector('.task-done')
      doneChk.checked = !!task.done
      doneChk.addEventListener('change',()=>toggleDone(list.id,task.id,doneChk.checked))
      const delBtn = tfrag.querySelector('.delete-task')
      delBtn.addEventListener('click',()=>{ if(confirm('Eliminar tarea?')) deleteTask(list.id,task.id) })
      const pr = tfrag.querySelector('.priority')
      pr.classList.add(task.priority||'medium')

      // drag events for task
      tnode.addEventListener('dragstart', e=>{
        drag = {type:'task', listId:list.id, taskId:task.id, node:tnode}
        tnode.setAttribute('dragging','')
        e.dataTransfer.effectAllowed='move'
      })
      tnode.addEventListener('dragend', ()=>{ drag={} ; tnode.removeAttribute('dragging') })

      tasksEl.appendChild(tfrag)
    })

    // list drag handlers (for reordering lists)
    sec.addEventListener('dragstart', e=>{
      if(e.target.closest('.task')) return // task handled separately
      drag = {type:'list', listId:list.id, node:sec}
      sec.setAttribute('dragging','')
      e.dataTransfer.effectAllowed='move'
    })
    sec.addEventListener('dragend', ()=>{ drag={}; sec.removeAttribute('dragging') })

    // allow dropping tasks into list
    tasksEl.addEventListener('dragover', e=>{ e.preventDefault(); e.dataTransfer.dropEffect='move' })
    tasksEl.addEventListener('drop', e=>{
      e.preventDefault()
      if(!drag.type) return
      if(drag.type==='task'){
        if(drag.listId===list.id) return // same list, ignore (we'll implement append)
        // move task between lists
        const from = data.lists.find(l=>l.id===drag.listId)
        const t = from.tasks.find(x=>x.id===drag.taskId)
        from.tasks = from.tasks.filter(x=>x.id!==drag.taskId)
        list.tasks.push(t)
        save(); render()
      }
    })

    // reorder tasks within same list by dropping before/after
    tasksEl.addEventListener('dragenter', e=>e.preventDefault())
    tasksEl.addEventListener('dragover', e=>{
      e.preventDefault()
      const after = getDragAfterElement(tasksEl, e.clientY)
      const draggingEl = container.querySelector('[dragging]')
      if(!draggingEl) return
      if(after==null) tasksEl.appendChild(draggingEl)
      else tasksEl.insertBefore(draggingEl, after)
    })
    tasksEl.addEventListener('drop', e=>{
      e.preventDefault()
      // update order in data model
      const newOrder = Array.from(tasksEl.children).map(ch=>ch.dataset.id)
      const listRef = data.lists.find(l=>l.id===list.id)
      listRef.tasks = newOrder.map(id=>{ return listRef.tasks.find(t=>t.id===id) }).filter(Boolean)
      save(); render()
    })

    // add task form
    const addTaskBtn = frag.querySelector('.add-task')
    const addForm = frag.querySelector('.add-task-form')
    const saveBtn = frag.querySelector('.save-task')
    const cancelBtn = frag.querySelector('.cancel-task')
    const inputTitle = frag.querySelector('.task-title')
    const inputDesc = frag.querySelector('.task-desc')
    const inputPr = frag.querySelector('.task-priority')

    addTaskBtn.addEventListener('click', ()=>{ addForm.classList.remove('hidden'); inputTitle.focus() })
    cancelBtn.addEventListener('click', ()=>{ addForm.classList.add('hidden'); inputTitle.value=''; inputDesc.value=''; inputPr.value='medium' })
    saveBtn.addEventListener('click', ()=>{
      const t = inputTitle.value.trim(); if(!t) return alert('Escribe un título')
      addTask(list.id, t, inputDesc.value.trim(), inputPr.value)
      inputTitle.value=''; inputDesc.value=''; inputPr.value='medium'; addForm.classList.add('hidden')
    })

    // delete list
    const delListBtn = frag.querySelector('.delete-list')
    delListBtn.addEventListener('click', ()=>{ if(confirm('Eliminar lista y todas sus tareas?')) deleteList(list.id) })

    container.appendChild(frag)
  })
}

function getDragAfterElement(container, y){
  const draggableElements = [...container.querySelectorAll('.task:not([dragging])')]
  return draggableElements.reduce((closest, child)=>{
    const box = child.getBoundingClientRect()
    const offset = y - box.top - box.height/2
    if(offset<0 && offset>closest.offset){
      return {offset, element:child}
    }else return closest
  }, {offset:Number.NEGATIVE_INFINITY}).element
}

// global handlers
addListBtn.addEventListener('click', ()=>createList())
clearAllBtn.addEventListener('click', ()=>{ if(confirm('Borrar todo (listas y tareas)?')){ data={lists:[]}; save(); render() } })

// init with a sample list if empty
load()
if(data.lists.length===0){ createList('Mis tareas'); addTask(data.lists[0].id,'Ejemplo: Comprar leche','Ir al supermercado', 'medium'); save() }
render()
 

