import {SERVER_KEY,statuses,saveServer,filterBooks,makeBook,request} from './api.js';
const $ = id => document.getElementById(id);
let server = '', books = [], editing = null;
const form = $('book-form');
function message(text,error=false){$('message').textContent=text;$('message').classList.toggle('error',error);}
function resetForm(){editing=null;form.reset();$('form-title').textContent='Новая книга';$('save').textContent='Добавить';$('cancel').hidden=true;}
function element(tag,text,cls){const node=document.createElement(tag);node.textContent=text;if(cls)node.className=cls;return node;}
function render(){
  $('total').textContent=books.length;$('reading').textContent=books.filter(b=>b.status==='reading').length;$('finished').textContent=books.filter(b=>b.status==='finished').length;
  const list=$('books');list.replaceChildren();
  const visible=filterBooks(books,$('query').value,$('filter').value);
  if(!visible.length)list.append(element('p','Нет записей.'));
  for(const book of visible){
    const card=element('article','','book');card.append(element('h3',book.title),element('p',book.author),element('p',`${statuses[book.status]} · ${book.rating ? `${book.rating}/5` : 'Без оценки'}`,'tag'));
    if(book.review)card.append(element('p',book.review,'review'));
    const actions=element('div','','inline');const edit=element('button','Изменить','secondary');edit.type='button';edit.onclick=()=>{editing=book.id;for(const key of ['title','author','status','rating','review'])form.elements[key].value=book[key];$('form-title').textContent='Редактирование';$('save').textContent='Сохранить';$('cancel').hidden=false;form.scrollIntoView({block:'nearest'});};
    const del=element('button','Удалить','secondary');del.type='button';del.onclick=async()=>{if(!confirm(`Удалить «${book.title}»?`))return;try{await request(server,`/api/books/${book.id}`,'DELETE');if(editing===book.id)resetForm();await load();message('Книга удалена');}catch(e){message(e.message,true);}};
    actions.append(edit,del);card.append(actions);list.append(card);
  }
}
async function load(){books=await request(server,'/api/books');render();}
async function connect(){try{server=saveServer(localStorage,$('server').value);$('server').value=server;$('save').disabled=true;books=[];resetForm();render();await request(server,'/health');await load();$('save').disabled=false;message('Сервер подключён: '+server);}catch(e){server='';$('save').disabled=true;message('Не удалось подключиться: '+e.message,true);}}
$('connection').onsubmit=e=>{e.preventDefault();connect();};
form.onsubmit=async e=>{e.preventDefault();if(!server)return;try{const book=makeBook(Object.fromEntries(new FormData(form)));await request(server,editing===null?'/api/books':`/api/books/${editing}`,editing===null?'POST':'PUT',book);resetForm();await load();message('Книга сохранена');}catch(err){message(err.message,true);}};
$('cancel').onclick=resetForm;$('query').oninput=render;$('filter').onchange=render;
$('server').value=localStorage.getItem(SERVER_KEY)||'';render();if($('server').value)connect();
