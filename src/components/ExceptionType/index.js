/**
 * @author xiaoshan.yang
 * @email xiaoshan.yang@envision-digital.com
 * @date 2019/9/12
 */
import React, {useEffect, useState} from 'react';
import './index.css';
import {Icon} from "antd";

export function ExceptionType(props) {
  const COMPONENT_ID = "exception_type";
  const {types, onExceptionChanged, defaultChecked} = props;
  const [current, setException] = useState(defaultChecked ? types.find(item => item.id === defaultChecked) : types[0]);
  const [showException, setShowException] = useState(false);
  const [rect, setRect] = useState({x: 0, y: 0, width: 0, height: 0});

  function onClick(e) {
    setShowException(!showException);
    setRect(e.currentTarget.getBoundingClientRect());
  }

  function onExceptionClick(type) {
    setException(type);
    setShowException(false);
    onExceptionChanged && onExceptionChanged(type);
  }

  function hideException(e) {
    if (e.target.id !== COMPONENT_ID) {
      setShowException(false);
    }
    return true;
  }

  useEffect(() => {
    document.addEventListener("click", hideException);
    return () => document.removeEventListener('click', hideException)
  }, [showException]);

  return (
    <div className="exception-type">
      <span className="exception-drop-down-label"
            id={COMPONENT_ID}
            onClick={onClick}>
        {current.name}<Icon type={"caret-down"}/>
    </span>
      <div className="exception-drop-down" style={{
        top: rect.height,
        left: 0,
        width: rect.width,
        display: showException ? "block" : "none"
      }}>
        {
          types.map(type => <div key={type.id}
                                 style={{
                                   backgroundColor: current.id === type.id ? "#28c6de" : "inherit"
                                            }}
                                 onClick={() => onExceptionClick(type)}
                                 className="exception-drop-down-item">{type.name}</div>)
        }
      </div>
    </div>
  )
}
