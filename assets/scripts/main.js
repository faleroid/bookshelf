const books = [];
const RENDER_EVENT = 'render-book';
const STORAGE_KEY = 'KEY_STORAGE_BOOKSHELF'
const SAVED_EVENT = 'saved-book';

let editingBookId = null;

function isStorageExist(){
  if (typeof (Storage) === "undefined") {
    alert('Browswer lu ga mendukung web storage bre!');
    return false;
  }
  return true;
}

function saveData() {
  if (isStorageExist()) {
    const parsed = JSON.stringify(books);
    localStorage.setItem(STORAGE_KEY, parsed);
    document.dispatchEvent(new Event(SAVED_EVENT));
  }
}

document.addEventListener(SAVED_EVENT, function () {
  console.log(localStorage.getItem(STORAGE_KEY));
});

function findBook(bookId) {
  for (const book of books) {
    if (book.id === bookId) {
      return book;
    }
  }
  return null;
}

function findBookIndex(bookId) {
  for (let index in books) {
    if (books[index].id === bookId) {
      return index;
    }
  }
  return -1;
}

function addBookToCompleted (bookId) {
  const bookTarget = findBook(bookId);
  
  if (bookTarget == null) return;
  
  bookTarget.isComplete = true;
  document.dispatchEvent(new Event(RENDER_EVENT));
  saveData();
}

function editBook(book) {
  document.getElementById('bookFormTitle').value = book.title;
  document.getElementById('bookFormAuthor').value = book.author;
  document.getElementById('bookFormYear').value = book.year.toString();
  document.getElementById('bookFormIsComplete').checked = book.isComplete;

  editingBookId = book.id;

  document.getElementById('bookFormSubmit').innerText = 'Simpan Perubahan';
}

function removeBook(bookId){
  const bookIndex = findBookIndex(bookId);
  
  if (bookIndex === -1) return;

  books.splice(bookIndex, 1);
  document.dispatchEvent(new Event(RENDER_EVENT));
  saveData();
}

function generateId() {
    return +new Date();
}

function generateBookObject(id, title, author, year, isComplete) {
  return {
    id,
    title,
    author,
    year,
    isComplete
  }
}

function addBook() {
  const id = generateId();
  const title = document.getElementById('bookFormTitle').value;
  const author = document.getElementById('bookFormAuthor').value;
  const year = parseInt(document.getElementById('bookFormYear').value);
  const isComplete = document.getElementById('bookFormIsComplete').checked;
    
  if (editingBookId !== null) {
    const book = findBook(editingBookId);
    book.title = title;
    book.author = author;
    book.year = year;
    book.isComplete = isComplete;

    editingBookId = null;
    document.getElementById('bookFormSubmit').innerText = 'Masukkan Buku ke rak';
  } else {
    const bookId = id;
    const bookObject = generateBookObject(bookId, title, author, year, isComplete);
    books.push(bookObject);
  }

  document.getElementById('bookForm').reset();
  document.dispatchEvent(new Event(RENDER_EVENT));
  saveData();
}

function makeBook(bookObject) {
    const textTitle = document.createElement('h3');
    textTitle.setAttribute('data-testid', 'bookItemTitle');
    textTitle.innerText = bookObject.title;

    const textAuthor = document.createElement('p');
    textAuthor.setAttribute('data-testid', 'bookItemAuthor');
    textAuthor.innerText = bookObject.author;

    const textYear = document.createElement('p');
    textYear.setAttribute('data-testid', 'bookItemYear')
    textYear.innerText = bookObject.year;

    const container = document.createElement('div');
    container.setAttribute('data-bookid', bookObject.id);
    container.setAttribute('data-testid', 'bookItem');

    const buttonWrapper = document.createElement('div');
    buttonWrapper.classList.add('btn-wrapper');

    if (bookObject.isComplete) {
        const editButton = document.createElement('button');
        editButton.classList.add('edit-btn');
        editButton.setAttribute('data-testid', 'bookItemEditButton');
        editButton.innerHTML = '<i class="fa-regular fa-pen-to-square"></i>';
        editButton.addEventListener('click', function () {
          editBook(bookObject);
        });

        const trashButton = document.createElement('button');
        trashButton.classList.add('trash-btn');
        trashButton.setAttribute('data-testid', 'bookItemDeleteButton');
        trashButton.innerHTML = '<i class="fa-solid fa-minus"></i>';
        trashButton.addEventListener('click', function () {
            removeBook(bookObject.id);
        });

        buttonWrapper.append(editButton, trashButton);
    } else {
        const checkButton = document.createElement('button');
        checkButton.classList.add('check-btn');
        checkButton.setAttribute('data-testid', 'bookItemIsCompleteButton');
        checkButton.innerHTML = '<i class="fa-solid fa-check"></i>';
        checkButton.addEventListener('click', function () {
            addBookToCompleted(bookObject.id);
        });

        const editButton = document.createElement('button');
        editButton.classList.add('edit-btn');
        editButton.setAttribute('data-testid', 'bookItemEditButton');
        editButton.innerHTML = '<i class="fa-regular fa-pen-to-square"></i>';
        editButton.addEventListener('click', function () {
          editBook(bookObject);
        });

        const trashButton = document.createElement('button');
        trashButton.classList.add('trash-btn');
        trashButton.setAttribute('data-testid', 'bookItemDeleteButton');
        trashButton.innerHTML = '<i class="fa-solid fa-minus"></i>';
        trashButton.addEventListener('click', function () {
            removeBook(bookObject.id);
        });

        buttonWrapper.append(checkButton, editButton, trashButton);
    }

    container.append(textTitle, textAuthor, textYear, buttonWrapper);

    return container;
}

document.addEventListener(RENDER_EVENT, function () {

    const incompleteBook = document.getElementById('incompleteBookList');
    const completeBook = document.getElementById('completeBookList');
    
    incompleteBook.innerHTML = '';
    completeBook.innerHTML = '';

    for (const book of books) {
        const bookElement = makeBook(book);

        if (book.isComplete) {
            completeBook.append(bookElement); 
        } else {
            incompleteBook.append(bookElement); 
        }
    }
});

function searchingBook(){
  const searchBook = document.getElementById('searchBook');
  searchBook.addEventListener('submit', function (event) {
    event.preventDefault();

    const searchInput = document.getElementById('searchBookTitle').value.toUpperCase().trim();
    console.log("Form disubmit, input:", searchInput); 

    if (searchInput === '') {
      document.dispatchEvent(new Event(RENDER_EVENT));
    } else {
      document.dispatchEvent(new CustomEvent('search-book', { detail: searchInput }));
    }
  });
}

document.addEventListener('search-book', function (event) {
  const query = event.detail;

  const incompleteBook = document.getElementById('incompleteBookList');
  const completeBook = document.getElementById('completeBookList');

  incompleteBook.innerHTML = '';
  completeBook.innerHTML = '';

  for (const book of books) {
    const upperCase = book.title.toUpperCase();

    if (upperCase.includes(query)) {
      const bookElement = makeBook(book);
      if (book.isComplete) {
        completeBook.append(bookElement);
      } else {
        incompleteBook.append(bookElement);
      }
    }
  }
});

function loadDataFromStorage() {
  const serializedData = localStorage.getItem(STORAGE_KEY);
  let data = JSON.parse(serializedData);
 
  if (data !== null) {
    for (const book of data) {
      books.push(book);
    }
  }
 
  document.dispatchEvent(new Event(RENDER_EVENT));
}

document.addEventListener('DOMContentLoaded', function () {
  const submitForm = document.getElementById('bookForm');
  submitForm.addEventListener('submit', function (event) {
    event.preventDefault();
    addBook();
  });

  searchingBook();

  if (isStorageExist()) {
    loadDataFromStorage();
  }
});